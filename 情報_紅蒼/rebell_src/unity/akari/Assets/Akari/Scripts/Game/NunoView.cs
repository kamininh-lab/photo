using UnityEngine;

namespace Akari
{
    /// <summary>ふたりで使う一枚のパラシュート。ひらき具合・曲げ・はためきで、毎コマ形を作る</summary>
    public sealed class NunoView
    {
        public readonly Transform t; readonly Mesh m, mh; readonly Kata k = new Kata(), h = new Kata(); readonly MeshRenderer r, rh; const int HEYA = 15, TATE = 6; const float HABA = 9.6f, OKU = 2.5f, TAKA = 5.6f;
        /// <summary>ひらき（0〜1）、左右の引き（−1〜1）、ブレーキ（0〜1）、速さの伸び（0〜1。紅のとき、たたまる）</summary>
        public float neru, hiraki = 1, hiku, brake, tatami;
        readonly Vector3[] te = new Vector3[4]; float ba;
        public NunoView(System.Func<string, Shader> sh, System.Func<string, bool, Texture> pic)
        {
            t = new GameObject("パラシュート").transform; var mat = new Material(sh("Akari/Nuno")) { hideFlags = HideFlags.HideAndDontSave, renderQueue = 2004 }; mat.SetTexture("_Moyou", pic("nuno.avif", true)); m = new Mesh { name = "nuno", hideFlags = HideFlags.HideAndDontSave }; mh = new Mesh { name = "himo", hideFlags = HideFlags.HideAndDontSave }; m.MarkDynamic(); mh.MarkDynamic(); r = Kata.Oku("布", m, mat, t); rh = Kata.Oku("紐", mh, mat);
        }
        public void Mieru(bool b) { r.enabled = rh.enabled = b; }
        // 布の上の点。s = 左右（−1〜1）、c = 前後（0 前〜1 うしろ）、ue = 上の面か
        Vector3 P(float s, float c, bool ue)
        {
            float a = s * 0.86f, w = HABA * 0.5f * Mathf.Lerp(0.16f, 1, hiraki) * Mathf.Lerp(1, 0.70f, tatami), R = w / Mathf.Sin(0.86f), cs = OKU * Mathf.Lerp(0.55f, 1, hiraki) * (1 - 0.30f * s * s), x = Mathf.Sin(a) * R, y = (Mathf.Cos(a) - 1) * R * 0.80f; float at = ue ? Mathf.Sqrt(Mathf.Max(0, c)) * (1 - c) * 1.05f * (0.52f - 0.14f * s * s) : -0.05f * Mathf.Sin(c * 3.14f); at *= Mathf.Lerp(0.5f, 1, hiraki); float cell = Mathf.Abs(Mathf.Sin((s * 0.5f + 0.5f) * HEYA * Mathf.PI)); at += (ue ? 0.13f : -0.06f) * cell * Mathf.Sin(c * 2.9f + 0.2f);
            float bu = Mathf.Clamp01(brake + Mathf.Max(0, hiku * s) * 1.1f), d = Mathf.Max(0, c - 0.62f); y -= d * d * 5.2f * bu; y += at + Mathf.Sin(ba * 9 + s * 7 + c * 5) * 0.030f * (0.4f + c) * (1 + tatami * 2.2f) + (1 - hiraki) * Mathf.Sin(ba * 17 + s * 9 + c * 11) * 0.35f; float z = (0.34f - c) * cs - tatami * s * s * 1.5f; y -= tatami * s * s * 0.7f; var q = new Vector3(x, y + TAKA * Mathf.Lerp(0.72f, 1, hiraki), z); if (neru <= 0) return q; float si = Mathf.Sin(s * 11 + c * 4) * 0.5f + Mathf.Sin(s * 5.3f - c * 6 + 1) * 0.5f; var g = new Vector3(s * 3.3f + Mathf.Sin(c * 5 + s * 3) * 0.25f, 0.10f + (0.16f + 0.14f * si) * Mathf.Sin(c * 3.1f) * (1 - s * s * 0.6f) + (ue ? 0.05f : 0), -c * 2.6f + Mathf.Sin(s * 4.5f) * 0.45f + 0.6f); return Vector3.Lerp(q, g, neru);
        }
        /// <summary>tl, tr … つかむ所（世界での描く場所。紅の左・右、蒼の左・右）</summary>
        public void Tick(float dt, Vector3[] tsukamu, Camera cam)
        {
            ba += dt * (1 + tatami); k.Clear(); int n = HEYA * 3; var w = Kata.C(1, 1, 1, 1); for (int f = 0; f < 2; f++) { int o = k.nv; for (int i = 0; i <= n; i++) for (int j = 0; j <= TATE; j++) { float s = i * 2f / n - 1, c = j / (float)TATE; var p = P(s, c, f == 0); var nn = Vector3.Cross(P(s, c - 0.03f, f == 0) - P(s, c + 0.03f, f == 0), P(s + 0.02f, c, f == 0) - P(s - 0.02f, c, f == 0)).normalized * (f == 0 ? 1 : -1); k.Add(p, Kata.N(nn), w, (s * 0.5f + 0.5f), c * 0.95f); } for (int i = 0; i < n; i++) for (int j = 0; j < TATE; j++) { int q = o + i * (TATE + 1) + j; k.Quad(q, q + 1, q + TATE + 2, q + TATE + 1); } }
            // 前の口（空気が入る黒い所）と、はしの板
            var kuro = Kata.C(0.13f, 0.08f, 0.09f); for (int i = 0; neru < 0.5f && i < HEYA; i++) { float a = i * 2f / HEYA - 1 + 0.016f, b = (i + 1) * 2f / HEYA - 1 - 0.016f; k.Men(P(a, 0.02f, false), P(a, 0.055f, true), P(b, 0.055f, true), P(b, 0.02f, false), kuro); } for (int g = -1; g <= 1; g += 2) { for (int j = 0; j < TATE; j++) { float c = j / (float)TATE, d = (j + 1f) / TATE; k.Men(P(g, c, false), P(g, c, true), P(g, d, true), P(g, d, false), g < 0 ? Kata.C(0.80f, 0.20f, 0.24f) : Kata.C(0.24f, 0.42f, 0.86f)); } }
            k.Make("nuno", Kata.ZENBU, m); h.Clear(); var M = t.localToWorldMatrix; var e = cam.transform.position; var hc = Kata.C(0.93f, 0.88f, 0.82f); var hc2 = Kata.C(0.95f, 0.62f, 0.30f); float px = Mathf.Tan(cam.fieldOfView * 0.5f * Mathf.Deg2Rad) * 2 / Mathf.Max(360, cam.pixelHeight);
            void Ito(Vector3 a, Vector3 b, float hu, Color32 c) { var d = b - a; for (int i = 0; i < 2; i++) { } var x0 = Vector3.Cross(d, e - a).normalized; float ra = Mathf.Max(hu, px * (e - a).magnitude * 0.55f), rb = Mathf.Max(hu, px * (e - b).magnitude * 0.55f); var nn = Kata.N((e - a).normalized); int q = h.Add(a - x0 * ra, nn, c); h.Add(b - x0 * rb, nn, c); h.Add(b + x0 * rb, nn, c); h.Add(a + x0 * ra, nn, c); h.Quad(q, q + 1, q + 2, q + 3); }
            for (int g = 0; g < 2; g++) { var fu = (tsukamu[g] + tsukamu[g + 2]) * 0.5f; var eda = new Vector3[4]; for (int i = 0; i < 4; i++) { float s = g == 0 ? -0.90f + i * 0.245f : 0.90f - i * 0.245f; var to = M.MultiplyPoint3x4(P(s, 0.28f, false)); var bun = Vector3.Lerp(tsukamu[g == 0 ? (i < 2 ? 0 : 1) : (i < 2 ? 3 : 2)], to, 0.48f); Ito(tsukamu[g == 0 ? (i < 2 ? 0 : 1) : (i < 2 ? 3 : 2)], bun, 0.009f, hc); for (int c = 0; c < 3; c++) for (int w2 = -1; w2 <= 1; w2 += 2) Ito(bun, M.MultiplyPoint3x4(P(Mathf.Clamp(s + w2 * 0.06f, -1, 1), 0.10f + c * 0.34f, false)), 0.0045f, hc); } var ato = g == 0 ? -1 : 1; for (int i = 0; i < 3; i++) Ito(tsukamu[g == 0 ? 0 : 3], M.MultiplyPoint3x4(P(ato * (0.45f + i * 0.24f), 1, false)), 0.0055f, hc2); }
            h.Make("himo", Kata.ZENBU, mh); rh.enabled = r.enabled && neru < 0.25f;
        }
    }
}
