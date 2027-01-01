using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// 水の上の景色（はじまりと、おわり）。空・雲・海の面・開聞岳・岬の陸。
    /// 海の中の物がうつらないように、ずっと上（高さ Y）に、別の場所として置いてある
    /// </summary>
    public sealed class Shore
    {
        public const float Y = 300; public readonly Transform root; readonly Material sky, wave, land; readonly Vector4[] body = new Vector4[3]; static Texture2D cloud; Vector2 sunWas; bool on;
        static readonly int P = Shader.PropertyToID("_ShoreP"), H = Shader.PropertyToID("_ShoreY");
        public bool On { get { return on; } }

        public Shore(Transform parent, Shader skyShader, Shader waveShader)
        {
            root = Prop.Make("Shore", null, null, parent, Vector3.zero, Quaternion.identity); if (cloud == null) cloud = Clouds(); sky = new Material(skyShader) { hideFlags = HideFlags.HideAndDontSave }; sky.SetTexture("_Cloud", cloud); wave = new Material(waveShader) { hideFlags = HideFlags.HideAndDontSave }; land = Prop.Mat(Color.white, 0, null, false, 0, 0.25f); land.SetFloat("_Line", 0);      // 遠くの山には、輪かく線を引かない（細すぎて、点々になる）
            Prop.Make("Sky", Dome(), sky, root, Vector3.zero, Quaternion.identity); Prop.Make("Water", Disc(), wave, root, Vector3.zero, Quaternion.identity); Prop.Make("Kaimondake", Kaimon(), land, root, new Vector3(192, Y - 1.2f, -46), Quaternion.identity); Prop.Make("Land", Land(), land, root, new Vector3(0, Y - 0.6f, 0), Quaternion.identity); root.gameObject.SetActive(false);
        }
        /// <summary>海面にうかべる物（はじめは見えない）。海の上の場面といっしょに片づく</summary>
        public Transform Put(string name, Mesh mesh, Material mat, float size) { var t = Prop.Make(name, mesh, mat, root, Vector3.zero, Quaternion.identity, size); t.gameObject.SetActive(false); return t; }
        public void Kill() { Prop.Kill(root.gameObject); Prop.Kill(sky); Prop.Kill(wave); }

        /// <summary>波の高さ（Wave.shader と同じ式）。体をうかべるのに使う</summary>
        public static float Wave(float x, float z, float t) { return 0.055f * Mathf.Sin(x * 0.55f + z * 0.35f + t * 1.15f) + 0.040f * Mathf.Sin(x * -0.42f + z * 0.86f + t * 1.55f) + 0.018f * Mathf.Sin(x * 1.9f - z * 1.3f + t * 2.3f); }
        /// <summary>体を、水の面にうかべたときの場所（deep = 腰が、面より何 m 下か）</summary>
        public static Vector3 Float(float x, float z, float deep, float t) { return new Vector3(x, Y + Wave(x, z, t) - deep, z); }

        public void Show(bool v)
        {
            if (v == on) return; on = v; root.gameObject.SetActive(v); var S = Sea.I; if (S == null) return; S.under = !v; if (v) { sunWas = S.sun; S.sun = new Vector2(-68, 34); } else S.sun = sunWas; Shader.SetGlobalFloat(H, Y);
        }
        /// <summary>輪を広げる体（i = 0〜2。r = 0 でなし）</summary>
        public void Body(int i, Vector3 p, float r) { body[i] = new Vector4(p.x, p.y, p.z, r); Shader.SetGlobalVectorArray(P, body); }

        // ---------- 形 ----------
        static Mesh Raw(string n, Vector3[] v, int[] t) { var m = new Mesh { name = n, hideFlags = HideFlags.DontSave }; m.vertices = v; m.triangles = t; m.bounds = new Bounds(Vector3.zero, Vector3.one * 1e5f); return m; }
        static Mesh Dome() { const int U = 24, W = 12; var v = new Vector3[(U + 1) * (W + 1)]; var t = new int[U * W * 6]; int q = 0; for (int j = 0; j <= W; j++) for (int i = 0; i <= U; i++) { float a = i * Mathf.PI * 2 / U, b = Mathf.PI * (j / (float)W - 0.5f); v[j * (U + 1) + i] = new Vector3(Mathf.Sin(a) * Mathf.Cos(b), Mathf.Sin(b), Mathf.Cos(a) * Mathf.Cos(b)); } for (int j = 0; j < W; j++) for (int i = 0; i < U; i++) { int a = j * (U + 1) + i; t[q++] = a; t[q++] = a + U + 1; t[q++] = a + 1; t[q++] = a + 1; t[q++] = a + U + 1; t[q++] = a + U + 2; } return Raw("Sky", v, t); }
        static Mesh Disc() { const int U = 72, W = 46; var v = new Vector3[(U + 1) * (W + 1)]; var t = new int[U * W * 6]; int q = 0; for (int j = 0; j <= W; j++) for (int i = 0; i <= U; i++) { float a = i * Mathf.PI * 2 / U, r = 250 * Mathf.Pow(j / (float)W, 2.7f); v[j * (U + 1) + i] = new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r); } for (int j = 0; j < W; j++) for (int i = 0; i < U; i++) { int a = j * (U + 1) + i; t[q++] = a; t[q++] = a + U + 1; t[q++] = a + 1; t[q++] = a + 1; t[q++] = a + U + 1; t[q++] = a + U + 2; } return Raw("Water", v, t); }

        /// <summary>開聞岳。すそは少しそって、上の方で一度ふくらむ（二つの火山が重なった形）。朝の光で、谷の筋が見える</summary>
        static Mesh Kaimon()
        {
            var m = new MeshKit(); const float R = 86, T = 37.5f; m.Solid(84, 22, new Vector3(0, 8, 0), (u, v) => { float a = u * Mathf.PI * 2, rib = Mathx.Noise(Mathf.Cos(a) * 5, v * 1.6f, Mathf.Sin(a) * 5) * 0.6f + Mathx.Noise(Mathf.Cos(a) * 13, v * 3, Mathf.Sin(a) * 13) * 0.35f, h = v < 0.72f ? T * 0.72f * Mathf.Pow(v / 0.72f, 1.28f) : T * (0.72f + 0.28f * Mathf.Sin((v - 0.72f) / 0.28f * Mathf.PI / 2)), r = R * (1 - v) * (1 - 0.10f * Mathf.Sin(v * Mathf.PI)) + (v > 0.66f && v < 0.8f ? 1.2f : 0); r *= 1 + rib * 0.16f * Mathf.Sin(Mathf.Min(1, v * 1.35f) * Mathf.PI); return new Vector3(Mathf.Cos(a) * r, h, Mathf.Sin(a) * r); },
                (u, v) => { var low = new Color(0.44f, 0.66f, 0.62f, 0); var high = new Color(0.47f, 0.66f, 0.74f, 0); float n = Mathx.Noise(u * 40, v * 9, 3); var c = Color.Lerp(low, high, Mathx.Step(0.05f, 0.75f, v)); c *= 1 + 0.07f * n; c.a = 0; return c; }); return m.Build("Kaimondake");
        }
        /// <summary>遠くの陸（ひくい丘のつらなり）。北（−z）から、開聞岳のふもとまで</summary>
        static Mesh Land()
        {
            var m = new MeshKit(); m.Patch(120, 4, (w, v) => { float u = 1 - w, a = Mathf.Lerp(200, 84, u) * Mathf.Deg2Rad, R = 206 + 24 * v + 9 * Mathx.Noise(u * 9, 1, 2), h = (3.0f + 6.5f * Mathf.Max(0, Mathx.Noise(u * 11, 4, 1)) + 2.4f * Mathx.Noise(u * 33, 2, 6)) * Mathf.Sin(Mathf.Min(1, (1 - u) * 6) * Mathf.PI / 2) * Mathf.Min(1, 0.2f + u * 5); return new Vector3(Mathf.Sin(a) * R, Mathf.Max(0.1f, h) * v, Mathf.Cos(a) * R); }, (u, v) => { var c = Color.Lerp(new Color(0.62f, 0.78f, 0.74f, 0), new Color(0.50f, 0.70f, 0.72f, 0), v); c.a = 0; return c; }); m.Patch(1, 1, (u, v) => Vector3.zero); return m.Build("Land");
        }

        /// <summary>もくもくした雲の帯。まるを重ねて描く（a = 形, r = 日なた）。横は、くり返しで元にもどる</summary>
        static Texture2D Clouds()
        {
            const int W = 1024, H = 224; var a = new float[W * H]; var l = new float[W * H]; for (int g = 0; g < 15; g++)
            {
                float cx = W * (g + 0.6f * Mathx.Hash(g, 1, 90)) / 15, by = 10 + 44 * Mathx.Hash(g, 2, 90) * Mathx.Hash(g, 3, 90), wide = 34 + 62 * Mathx.Hash(g, 4, 90), tall = (28 + 74 * Mathf.Pow(Mathx.Hash(g, 5, 90), 1.6f)) * (wide / 80); int n = 34; for (int i = 0; i < n; i++)
                {
                    float q = Mathx.Hash(g, i, 91) * 2 - 1, up = Mathx.Hash(g, i, 92), env = Mathf.Pow(1 - Mathf.Abs(q), 0.75f), x = cx + q * wide, y = by + up * tall * env * (1 - (float)i / n * 0.65f), r = (7 + 17 * Mathx.Hash(g, i, 93)) * (0.45f + 0.7f * env) * (0.75f + 0.45f * (1 - up)); int R = Mathf.CeilToInt(r + 3); for (int dy = -R; dy <= R; dy++) { int py = (int)y + dy; if (py < 0 || py >= H) continue; for (int dx = -R; dx <= R; dx++) { float d = Mathf.Sqrt(dx * dx + dy * dy), k = Mathf.Clamp01((r - d) / 6 + 0.5f); if (k <= 0) continue; float flat = Mathf.Clamp01((py - by + 5) / 6); k *= flat; int o = py * W + (((int)x + dx) % W + W) % W; if (k > a[o]) a[o] = k; if (d < r) { float lit = (-dx * 0.52f + dy * 0.85f) / r + 0.38f, e = Mathf.Clamp01((r - d) / 2); l[o] = Mathf.Lerp(l[o], Mathf.Clamp01(lit * 2.2f + 0.5f), e); } } }
                }
            }
            var c = new Color32[W * H]; for (int i = 0; i < c.Length; i++) { byte r = (byte)(255 * l[i]); c[i] = new Color32(r, r, r, (byte)(255 * a[i])); } var t = new Texture2D(W, H, TextureFormat.RGBA32, false, true) { name = "Clouds", wrapModeU = TextureWrapMode.Repeat, wrapModeV = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; t.SetPixels32(c); t.Apply(false, true); return t;
        }
    }
}
