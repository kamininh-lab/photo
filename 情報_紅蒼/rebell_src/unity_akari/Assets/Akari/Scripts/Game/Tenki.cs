using UnityEngine;

namespace Akari
{
    /// <summary>日の高さ（度）から、空・日の光・影・もや・月・星・人の光を決めて、すべての塗りへわたす</summary>
    public static class Tenki
    {
        struct Iro { public float a; public Vector3 z, m, h, s, hi, u, y; public float g, yo, mo, ex; }
        static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }
        static readonly Iro[] K =
        {
            new Iro { a = 18, z = V(.070f, .185f, .470f), m = V(.20f, .42f, .74f), h = V(.92f, .78f, .58f), s = V(.44f, .58f, .74f), hi = V(3.50f, 2.85f, 2.00f), u = V(.36f, .52f, .82f), y = V(.26f, .29f, .32f), g = .55f, yo = 0, mo = 1 / 46000f, ex = .92f },
            new Iro { a = 8, z = V(.050f, .125f, .370f), m = V(.22f, .31f, .58f), h = V(1.12f, .60f, .25f), s = V(.46f, .46f, .58f), hi = V(3.50f, 1.95f, .84f), u = V(.33f, .42f, .68f), y = V(.27f, .23f, .25f), g = .60f, yo = 0, mo = 1 / 42000f, ex = .94f },
            new Iro { a = 3, z = V(.034f, .076f, .270f), m = V(.27f, .20f, .42f), h = V(1.16f, .44f, .115f), s = V(.34f, .25f, .42f), hi = V(3.10f, 1.16f, .34f), u = V(.26f, .30f, .54f), y = V(.25f, .17f, .21f), g = .70f, yo = .02f, mo = 1 / 40000f, ex = .98f },
            new Iro { a = 0, z = V(.030f, .062f, .205f), m = V(.24f, .165f, .345f), h = V(1.28f, .36f, .095f), s = V(.27f, .19f, .34f), hi = V(1.55f, .50f, .17f), u = V(.165f, .175f, .36f), y = V(.17f, .10f, .15f), g = .8f, yo = .22f, mo = 1 / 40000f, ex = 1.06f },
            new Iro { a = -4, z = V(.014f, .030f, .115f), m = V(.085f, .078f, .200f), h = V(.66f, .215f, .130f), s = V(.070f, .074f, .180f), hi = V(0, 0, 0), u = V(.118f, .140f, .300f), y = V(.085f, .065f, .125f), g = .6f, yo = .70f, mo = 1 / 46000f, ex = 1.25f },
            new Iro { a = -11, z = V(.0050f, .0105f, .042f), m = V(.011f, .020f, .066f), h = V(.050f, .046f, .100f), s = V(.014f, .022f, .062f), hi = V(0, 0, 0), u = V(.046f, .064f, .150f), y = V(.026f, .028f, .056f), g = .0f, yo = 1, mo = 1 / 56000f, ex = 1.45f },
        };
        /// <summary>日の高さ（度）・方角（北から時計回りの度）・夜の深さ（0〜1）</summary>
        public static float hi = 14, hoko = 288, yoru; public static Vector3 mukiHi; public static Vector3 org; public static float t; public static float kumoKage = 0.5f, mori = 1; public static Vector3 tsuki = new Vector3(0.80f, 0.20f, -0.50f).normalized; public static float tsukiK = -1;
        static Vector3 zen;
        static Vector4 W(Vector3 v, float w) { return new Vector4(v.x, v.y, v.z, w); }
        /// <summary>リニアの光 → 画面の色（Sora.hlsl の Dashi と同じ）</summary>
        public static Color Dashi(Vector3 c, float ex) { float F(float x) { x = Mathf.Max(0, x * ex); x = x * (2.51f * x + 0.03f) / (x * (2.43f * x + 0.59f) + 0.14f); return Mathf.Pow(Mathf.Clamp01(x), 1 / 2.2f); } return new Color(F(c.x), F(c.y), F(c.z)); }
        public static void Set(float dt, Camera cam)
        {
            t += dt; if (t > 3600) t -= 3600; int i = 0; while (i < K.Length - 2 && hi < K[i + 1].a) i++; Iro p = K[i], q = K[i + 1]; float k = Mathf.Clamp01((p.a - hi) / (p.a - q.a)); Vector3 L(Vector3 a, Vector3 b) { return Vector3.Lerp(a, b, k); }
            float e = hi * Mathf.Deg2Rad, a0 = hoko * Mathf.Deg2Rad; mukiHi = new Vector3(Mathf.Sin(a0) * Mathf.Cos(e), Mathf.Sin(e), Mathf.Cos(a0) * Mathf.Cos(e)); yoru = Mathf.Lerp(p.yo, q.yo, k); var hc = L(p.hi, q.hi); float ex = Mathf.Lerp(p.ex, q.ex, k); var u = L(p.u, q.u); var y = L(p.y, q.y);
            Shader.SetGlobalVector("_Org", W(org, t)); Shader.SetGlobalVector("_Hi", W(mukiHi, Mathf.Tan(Mathf.Clamp(hi, -20, 60) * Mathf.Deg2Rad))); Shader.SetGlobalVector("_HiC", W(hc, Mathf.Lerp(p.g, q.g, k))); Shader.SetGlobalVector("_SkZ", L(p.z, q.z)); Shader.SetGlobalVector("_SkM", L(p.m, q.m)); Shader.SetGlobalVector("_SkH", L(p.h, q.h)); Shader.SetGlobalVector("_SkA", L(p.s, q.s)); Shader.SetGlobalVector("_AmU", W(u, yoru)); Shader.SetGlobalVector("_AmS", y);
            Shader.SetGlobalVector("_Moya", new Vector4(Mathf.Lerp(p.mo, q.mo, k) * mori, 1700, 0.965f, ex)); Shader.SetGlobalVector("_Tsuki", W(tsuki, tsukiK >= 0 ? tsukiK : Mathf.SmoothStep(0, 1, (yoru - 0.25f) / 0.5f)));
            // 雲の影は、日の低いほど遠くへずれる
            float f = 1500 / Mathf.Max(0.06f, Mathf.Tan(Mathf.Max(hi, 3) * Mathf.Deg2Rad)); Shader.SetGlobalVector("_KumoK", new Vector4(Mathf.Sin(a0) * f - t * 5, Mathf.Cos(a0) * f - t * 2, kumoKage * Mathf.Clamp01(hi / 3), 26000));
            // 人の色：日のあたる所は夕日の色、影は空の色へ寄せる
            var lit = Dashi((hc * 0.34f + u * 0.9f) * 0.72f, ex); var sun = Dashi(hc * 0.30f + u * 0.5f, ex); float mx = Mathf.Max(lit.r, lit.g, lit.b); Hero.SKY = new Color(lit.r, lit.g, lit.b) * Mathf.Lerp(1.02f / Mathf.Max(mx, 0.01f), 0.80f / Mathf.Max(mx, 0.01f), yoru); Shader.SetGlobalVector("_HitoK", new Vector4(1.10f, 0.92f, 0.78f, (1 - yoru) * 0.55f));
            var lv = mukiHi; lv.y = Mathf.Max(lv.y, 0.25f); if (yoru > 0.5f) lv = Vector3.Lerp(lv.normalized, new Vector3(tsuki.x, 0.6f, tsuki.z), (yoru - 0.5f) * 2); Look.light = lv.normalized; Look.rim = Color.Lerp(new Color(1.30f, 0.86f, 0.48f), new Color(0.92f, 0.36f, 0.42f), yoru); Look.rim2 = Color.Lerp(new Color(0.42f, 0.62f, 1.0f), new Color(0.34f, 0.48f, 1.0f), yoru); Look.rimK = 0.85f; Look.rimK2 = 0.35f;
            if (cam != null) { var r = cam.transform; float sx = Vector3.Dot(Look.light, r.right); float sg = sx >= 0 ? 1 : -1; Look.rimDir = new Vector2(0.80f * sg, 0.60f); Look.rimDir2 = new Vector2(-0.85f * sg, 0.50f); } Look.glow = Mathf.Lerp(0.34f, 0.55f, yoru); Look.threshold = Mathf.Lerp(0.90f, 0.62f, yoru); Look.vignette = 0.16f; Look.saturation = 1.06f;
        }
    }
}
