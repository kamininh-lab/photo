using UnityEngine;

namespace Ryugu
{
    /// <summary>ウミガメの形と模様。甲羅は うろこ板の並び（まん中 5 枚・左右 4 枚ずつ・ふち）、ひれと頭は、こい緑の板とクリーム色のすきま</summary>
    public static class TurtleShape
    {
        static Mesh mesh; static Texture2D tex;
        public static Mesh Mesh { get { if (mesh == null) mesh = Make(); return mesh; } }
        public static Texture2D Picture { get { if (tex == null) tex = Draw(); return tex; } }

        // 甲羅の、上から見た形（a = 角度）。前が広く、うしろへすぼまる
        static Vector2 Rim(float a) { float s = Mathf.Sin(a), c = Mathf.Cos(a), w = s < 0 ? 1 - 0.30f * s * s : 1 - 0.10f * s * s; return new Vector2(0.78f * c * w, 0.98f * s); }
        static Vector2 ShellUv(float x, float z) { return new Vector2((x / 1.72f + 0.5f) * 0.5f, z / 2.08f + 0.5f); }
        static Vector2 SkinUv(float u, float v) { return new Vector2(0.5f + 0.01f + 0.48f * Mathf.Repeat(u, 1.0001f), v); }

        static Mesh Make()
        {
            var k = new MeshKit(); Color cream = new Color(0.97f, 0.92f, 0.76f), white = Color.white;
            // 甲羅（上）
            k.color = white; int a = k.Patch(40, 12, (u, v) => { float t = u * Mathf.PI * 2, q = v * Mathf.PI / 2, s = Mathf.Pow(Mathf.Max(0, Mathf.Cos(q)), 0.80f); var r = Rim(t); float keel = Mathf.Exp(-r.x * r.x * s * s * 40) * 0.018f; return new Vector3(r.x * s, 0.02f + 0.40f * Mathf.Pow(Mathf.Sin(q), 1.15f) + keel * Mathf.Sin(q), r.y * s); });
            for (int i = a; i < k.Count; i++) k.Uv(i, ShellUv(k[i].x, k[i].z));
            // ふち（丸い厚み）と、おなか
            int b = k.Patch(40, 4, (u, v) => { float t = u * Mathf.PI * 2, q = v * Mathf.PI; var r = Rim(t); float o = 0.035f * Mathf.Sin(q); return new Vector3(r.x * (1 + o), 0.02f - 0.06f * v, r.y * (1 + o)); }, null, null, true); for (int i = b; i < k.Count; i++) { var p = k[i]; float l = 0.955f; k.Uv(i, ShellUv(p.x * l, p.z * l)); }
            k.color = cream; int e = k.Patch(28, 6, (u, v) => { float t = u * Mathf.PI * 2, q = v * Mathf.PI / 2, s = Mathf.Cos(q); var r = Rim(t); return new Vector3(r.x * s * 0.985f, -0.04f - 0.17f * Mathf.Sin(q), r.y * s * 0.985f); }, null, null, true); for (int i = e; i < k.Count; i++) k.Uv(i, new Vector2(0.995f, 0.995f));
            // おなかの板のすじ（下から見上げる場面で、のっぺりしないように）
            Vector3 Under(float x, float z) { float t = Mathf.Atan2(z / 0.98f, x / 0.78f); for (int n = 0; n < 3; n++) { float q = Mathf.Sin(t); t = Mathf.Atan2(z / 0.98f, x / (0.78f * (q < 0 ? 1 - 0.30f * q * q : 1 - 0.10f * q * q))); } var r = Rim(t) * 0.985f; float s = Mathf.Min(1, Mathf.Sqrt(x * x + z * z) / r.magnitude); return new Vector3(x, -0.044f - 0.17f * Mathf.Sqrt(1 - s * s), z); }
            k.color = new Color(0.78f, 0.66f, 0.42f); int g0 = k.Count; void Seam(System.Func<float, Vector2> f, float r) { var L = new Vector3[11]; for (int n = 0; n < 11; n++) { var q = f(n / 10f); L[n] = Under(q.x, q.y); } k.Tube(L, v => r * (0.55f + 0.45f * Mathf.Sin(v * Mathf.PI)), 6); }
            Seam(v => new Vector2(0, Mathf.Lerp(0.86f, -0.80f, v)), 0.0085f); foreach (float z in new[] { 0.60f, 0.33f, 0.04f, -0.26f, -0.54f }) Seam(v => { float x = (v * 2 - 1) * (0.56f - 0.30f * z * z); return new Vector2(x, z + 0.10f * x * x * (z > 0 ? -1 : 1) + 0.02f * Mathf.Abs(x)); }, 0.0080f); for (int e2 = -1; e2 <= 1; e2 += 2) { int d = e2; Seam(v => new Vector2(d * (0.50f - 0.26f * (v * 2 - 1) * (v * 2 - 1)), Mathf.Lerp(0.62f, -0.60f, v)), 0.0080f); }
            for (int i = g0; i < k.Count; i++) k.Uv(i, new Vector2(0.995f, 0.995f));
            // 首と頭
            k.color = white; int h = k.Tube(new[] { new Vector3(0, -0.02f, 0.74f), new Vector3(0, 0.02f, 1.00f), new Vector3(0, 0.06f, 1.20f) }, v => Mathf.Lerp(0.20f, 0.135f, v), 16, 0.86f); Skin(k, h, 1.6f, 0.4f);
            h = k.Patch(20, 14, (u, v) => { float t = u * Mathf.PI * 2, q = v * Mathf.PI, s = Mathf.Sin(q), z = -Mathf.Cos(q), y = Mathf.Sin(t) * s, x = Mathf.Cos(t) * s; float beak = Mathx.Step(0.45f, 1, z); return new Vector3(x * 0.158f * (1 - 0.40f * beak), 0.075f + y * (y > 0 ? 0.150f : 0.115f) * (1 - 0.18f * beak) - 0.035f * beak, 1.30f + z * 0.225f); }, null, null, true); Skin(k, h, 2.0f, 0.62f);
            // おなか側は、クリーム色
            for (int i = h; i < k.Count; i++) if (k[i].y < 0.035f) k.Uv(i, new Vector2(0.995f, 0.995f));
            // 目：大きく、黒く、光を 1 つ
            for (int s = -1; s <= 1; s += 2)
            {
                k.color = new Color(0.98f, 0.94f, 0.80f); int q = k.Ball(new Vector3(s * 0.116f, 0.102f, 1.385f), new Vector3(0.040f, 0.056f, 0.056f), 12, 8); White(k, q); k.color = new Color(0.10f, 0.09f, 0.13f); q = k.Ball(new Vector3(s * 0.128f, 0.102f, 1.392f), new Vector3(0.034f, 0.047f, 0.046f), 12, 8); White(k, q); k.color = new Color(1.6f, 1.6f, 1.6f); q = k.Ball(new Vector3(s * 0.156f, 0.122f, 1.406f), new Vector3(0.010f, 0.014f, 0.013f), 8, 6); White(k, q);
            }
            // 前のひれ（長いつばさ）・うしろのひれ・尾
            for (int s = -1; s <= 1; s += 2)
            {
                k.color = white; Fin(k, new[] { new Vector3(s * 0.44f, 0.00f, 0.60f), new Vector3(s * 0.84f, 0.02f, 0.72f), new Vector3(s * 1.22f, 0.02f, 0.48f), new Vector3(s * 1.52f, 0.00f, 0.02f) }, v => Mathf.Lerp(0.17f, 0.20f, Mathx.Step(0, 0.4f, v)) * Mathf.Sqrt(Mathf.Max(0, 1 - Mathf.Pow(v, 2.6f))) + 0.004f, 0.22f, s > 0 ? 1 : 2);
                Fin(k, new[] { new Vector3(s * 0.36f, -0.02f, -0.66f), new Vector3(s * 0.52f, -0.03f, -0.90f), new Vector3(s * 0.60f, -0.04f, -1.16f) }, v => Mathf.Lerp(0.12f, 0.17f, v) * Mathf.Sqrt(Mathf.Max(0, 1 - Mathf.Pow(v, 3))) + 0.004f, 0.20f, s > 0 ? 3 : 4);
            }
            k.bendNow = Vector3.zero; int z0 = k.Tube(new[] { new Vector3(0, -0.04f, -0.86f), new Vector3(0, -0.05f, -1.02f), new Vector3(0, -0.05f, -1.14f) }, v => 0.05f * (1 - v) + 0.004f, 8); Skin(k, z0, 1, 0.3f); return k.Build("Turtle");
        }
        static void Fin(MeshKit k, Vector3[] path, System.Func<float, float> rad, float flat, int part) { int o = k.Tube(path, rad, 14, flat), rows = (path.Length - 1) * 3; for (int i = o; i < k.Count; i++) { int j = (i - o) / 15, u = (i - o) % 15; float v = (float)j / rows; k.Bend(i, new Vector3(Mathf.Pow(v, 1.15f), part, v)); k.Uv(i, u > 7 && u < 14 ? new Vector2(0.995f, 0.995f) : SkinUv(0.08f + 0.36f * u / 14f, 0.04f + v * (rows > 7 ? 0.92f : 0.45f))); } }
        static void Skin(MeshKit k, int from, float a, float b) { for (int i = from; i < k.Count; i++) { var p = k[i]; k.Uv(i, SkinUv(0.5f + Mathf.Atan2(p.x, p.y - 0.02f) / Mathf.PI * 0.22f * a, Mathf.Repeat(p.z * b, 1) * 0.94f + 0.02f)); } }
        static void White(MeshKit k, int from) { for (int i = from; i < k.Count; i++) k.Uv(i, new Vector2(0.995f, 0.995f)); }

        // ---------- 模様（左半分 = 甲羅、右半分 = 皮ふ。右上のすみは白） ----------
        static Texture2D Draw()
        {
            const int W = 512, H = 256; var c = new Color[W * H]; var seeds = new System.Collections.Generic.List<Vector2>(); foreach (var z in new[] { 0.78f, 0.42f, 0.04f, -0.34f, -0.70f }) seeds.Add(new Vector2(0, z)); for (int s = -1; s <= 1; s += 2) foreach (var q in new[] { new Vector2(0.40f, 0.64f), new Vector2(0.46f, 0.24f), new Vector2(0.44f, -0.16f), new Vector2(0.36f, -0.54f) }) seeds.Add(new Vector2(q.x * s, q.y));
            Color dark = new Color(0.20f, 0.17f, 0.17f), brown = new Color(0.44f, 0.33f, 0.20f), amber = new Color(0.86f, 0.62f, 0.30f), gold = new Color(1.0f, 0.86f, 0.52f), olive = new Color(0.36f, 0.42f, 0.27f), cream = new Color(0.97f, 0.92f, 0.76f);
            for (int y = 0; y < H; y++) for (int x = 0; x < W; x++)
            {
                Color k; if (x < W / 2)
                {
                    float X = ((x + 0.5f) / (W / 2) - 0.5f) * 1.72f, Z = ((y + 0.5f) / H - 0.5f) * 2.08f, ang = Mathf.Atan2(Z / 0.98f, X / 0.78f); var rm = Rim(ang); float r = new Vector2(X, Z).magnitude / Mathf.Max(0.01f, rm.magnitude);
                    if (r > 0.845f) { float m = (ang / (Mathf.PI * 2) + 1) * 25, f = m - Mathf.Floor(m), e = Mathf.Min(Mathf.Min(f, 1 - f) * 0.5f, (r - 0.845f) * 0.9f), sp = Mathx.Noise(X * 14, Z * 14, 3); k = Color.Lerp(brown, amber, Mathx.Step(-0.1f, 0.35f, sp + (f - 0.5f) * 0.8f)); k = Color.Lerp(gold, k, Mathx.Step(0.97f, 0.93f, r)); k = Color.Lerp(dark, k, Mathx.Step(0.014f, 0.034f, e)); }
                    else { float a = 9, b = 9; int id = 0; for (int i = 0; i < seeds.Count; i++) { float d = new Vector2((X - seeds[i].x) * 0.92f, Z - seeds[i].y).magnitude - (i < 5 ? 0.0f : 0.02f); if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d; } float e = Mathf.Min((b - a) * 0.5f, (0.845f - r) * 0.8f); var o = seeds[id] + new Vector2(0, -0.10f); float th = Mathf.Atan2(Z - o.y, X - o.x), rr = new Vector2(X - o.x, Z - o.y).magnitude, st = Mathx.Noise(th * 5.2f + id * 9, rr * 2.2f, id) * 0.7f + Mathx.Noise(th * 13 + id * 5, rr * 4, id + 40) * 0.4f; k = Color.Lerp(brown, amber, Mathx.Step(-0.16f, 0.10f, st)); k = Color.Lerp(k, gold, Mathx.Step(0.30f, 0.52f, st)); k = Color.Lerp(k, olive, 0.22f + 0.20f * Mathx.Noise(X * 3, Z * 3, 8)); k = Color.Lerp(dark, k, Mathx.Step(0.006f, 0.022f, e)); if (e > 0.022f && e < 0.045f) k = Color.Lerp(k, gold, 0.30f); }
                }
                else
                {
                    float u = (x - W / 2 + 0.5f) / (W / 2), v = (y + 0.5f) / H; if (u > 0.965f || v > 0.985f) k = Color.white; else { float X = u * 11, Y = v * 13 + 0.5f * (Mathx.Floor(X) & 1), a = 9, b = 9; int ci = Mathx.Floor(X), cj = Mathx.Floor(Y); float hv = 0; for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { float px = ci + dx + 0.2f + 0.6f * Mathx.Hash(ci + dx, cj + dy, 71), py = cj + dy + 0.2f + 0.6f * Mathx.Hash(ci + dx, cj + dy, 72), d = Mathf.Sqrt((px - X) * (px - X) + (py - Y) * (py - Y)); if (d < a) { b = a; a = d; hv = Mathx.Hash(ci + dx, cj + dy, 73); } else if (d < b) b = d; } k = Color.Lerp(cream, Color.Lerp(olive * 0.92f, brown * 0.9f, hv), Mathx.Step(0.07f, 0.17f, b - a)); }
                }
                k.a = 1; c[y * W + x] = k;
            }
            var t = new Texture2D(W, H, TextureFormat.RGBA32, true, true) { name = "Turtle", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; t.SetPixels(c); t.Apply(true, true); return t;
        }
    }
}
