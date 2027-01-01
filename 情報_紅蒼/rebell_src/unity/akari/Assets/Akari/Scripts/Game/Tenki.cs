using UnityEngine;

namespace Akari
{
    /// <summary>日の高さ（度）から、空・日の光・影・もや・月・星・人の光を決めて、すべての塗りへわたす</summary>
    public static class Tenki
    {
        // 大気の中で光が散る計算（空気・海の上の霧・オゾン・何度も散る光）の表。sora.bin（作り方は geo/sora.py）：日の高さごとに、日の光・影の中の光・空の絵
        static int kn, kw, kh; static float[] ka; static Vector3[] kHi, kU, kS, kE; static ushort[] kx; static Texture2D tSora; static float mae = 999;
        static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }
        /// <summary>仕上げの色の手入れ（明るさ・あざやかさ・にじみ・四すみの暗さ）。ページから変えられる。書き出しなおさずに、機械に合わせるため</summary>
        public static Vector4 teire = new Vector4(1, 1, 1, 1);
        public static void Yomu(byte[] b)
        {
            float F(int o) { return System.BitConverter.ToSingle(b, o); } kn = System.BitConverter.ToInt32(b, 0); kw = System.BitConverter.ToInt32(b, 4); kh = System.BitConverter.ToInt32(b, 8); ka = new float[kn]; kHi = new Vector3[kn]; kU = new Vector3[kn]; kS = new Vector3[kn]; int p = 12; for (int i = 0; i < kn; i++, p += 40) { ka[i] = F(p); kHi[i] = V(F(p + 4), F(p + 8), F(p + 12)); kU[i] = V(F(p + 16), F(p + 20), F(p + 24)); kS[i] = V(F(p + 28), F(p + 32), F(p + 36)); }
            kE = new Vector3[kn * kw * kh]; for (int i = 0; i < kE.Length; i++, p += 6) kE[i] = V(Mathf.HalfToFloat(System.BitConverter.ToUInt16(b, p)), Mathf.HalfToFloat(System.BitConverter.ToUInt16(b, p + 2)), Mathf.HalfToFloat(System.BitConverter.ToUInt16(b, p + 4))); kx = new ushort[kw * kh * 4]; tSora = new Texture2D(kw, kh, TextureFormat.RGBAHalf, false, true) { name = "sora", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; mae = 999;
        }
        /// <summary>日の高さ（度）・方角（北から時計回りの度）・夜の深さ（0〜1）</summary>
        public static float hi = 14, hoko = 288, yoru; public static Vector3 mukiHi; public static Vector3 org; public static float t; public static float kumoKage = 0.5f, mori = 1; public static Vector3 tsuki = new Vector3(0.80f, 0.20f, -0.50f).normalized; public static float tsukiK = -1;
        static float shibori = -1; public static bool tobu; public static float cho;      // tobu：場面が変わって、しぼりをすぐ合わせる
        static Vector4 W(Vector3 v, float w) { return new Vector4(v.x, v.y, v.z, w); }
        /// <summary>リニアの光 → 画面の色（Sora.hlsl の Dashi と同じ）</summary>
        public static Color Dashi(Vector3 c, float ex) { float F(float x) { x = Mathf.Max(0, x * ex); x = x * (2.51f * x + 0.03f) / (x * (2.43f * x + 0.59f) + 0.14f); return Mathf.Pow(Mathf.Clamp01(x), 1 / 2.2f); } return new Color(F(c.x), F(c.y), F(c.z)); }
        public static void Set(float dt, Camera cam)
        {
            t += dt; if (t > 3600) t -= 3600; if (kE == null) return; int i = 0; while (i < kn - 2 && hi < ka[i + 1]) i++; float k = Mathf.Clamp01((ka[i] - hi) / (ka[i] - ka[i + 1])); Vector3 L(Vector3[] a) { return Vector3.Lerp(a[i], a[i + 1], k); }
            float e = hi * Mathf.Deg2Rad, a0 = hoko * Mathf.Deg2Rad; mukiHi = new Vector3(Mathf.Sin(a0) * Mathf.Cos(e), Mathf.Sin(e), Mathf.Cos(a0) * Mathf.Cos(e)); yoru = hi > 3 ? 0.02f * Mathf.InverseLerp(8, 3, hi) : hi > 0 ? Mathf.Lerp(0.22f, 0.02f, hi / 3) : hi > -4 ? Mathf.Lerp(0.70f, 0.22f, (hi + 4) / 4) : Mathf.Lerp(1, 0.70f, Mathf.Clamp01((hi + 11) / 7)); float y2 = yoru * yoru; if (cam != null) { float m = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.52f, 0.97f, Vector3.Dot(cam.transform.forward, mukiHi))) * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(-2.5f, 1.5f, hi)); shibori = dt <= 0 || shibori < 0 || tobu ? m : Mathf.MoveTowards(shibori, m, dt * 0.9f); tobu = false; } float ex = Mathf.Lerp(1, 0.62f, Mathf.Max(0, shibori));      // 日へ向くと、写真機のように、しぼりがしまる
            // 夜は、月と星のうすい青を足す（本物の夜より明るい。島の形が見えるように）
            var hc = L(kHi); float yk = Mathf.InverseLerp(-5.2f, -8.0f, hi), ak = (1 + 2.1f * yoru) * (1 + 0.18f * yk); ex *= 1 - 0.40f * yk; var u = (L(kU) * 1.30f + V(.026f, .040f, .100f) * y2) * ak; u = Vector3.Lerp(u, Vector3.one * (u.x * 0.2126f + u.y * 0.7152f + u.z * 0.0722f), 0.26f * Mathf.InverseLerp(0, 7, hi)); /* 日かげの舗装や白い土が、青むらさきに見えないように（写真機の色あわせ） */ { float y0 = u.x * 0.2126f + u.y * 0.7152f + u.z * 0.0722f; u = Vector3.Lerp(u, new Vector3(0.80f, 1.0f, 1.66f) * (y0 / 1.005f), 0.72f * Mathf.InverseLerp(3, -3, hi)); } /* 日の入りのあとの空あかりは、赤むらさきでなく、青（薄明の測りの値） */ var y = (L(kS) * 0.30f + V(.012f, .016f, .040f) * y2) * ak;      // 暮れるほど、地面を明るめに写す（夜に強い写真機のように）
            if (Mathf.Abs(hi - mae) > 0.015f) { mae = hi; int q0 = i * kw * kh, q1 = q0 + kw * kh, q = 0; for (int v = 0; v < kh; v++) { var yo = V(.0050f, .0105f, .0330f) * (y2 * (1.9f - 0.9f * v / (kh - 1f))); for (int x = 0; x < kw; x++, q++) { Vector3 a = kE[q0 + q], c = kE[q1 + q]; kx[q * 4] = Mathf.FloatToHalf(a.x + (c.x - a.x) * k + yo.x); kx[q * 4 + 1] = Mathf.FloatToHalf(a.y + (c.y - a.y) * k + yo.y); kx[q * 4 + 2] = Mathf.FloatToHalf(a.z + (c.z - a.z) * k + yo.z); kx[q * 4 + 3] = 15360; } } tSora.SetPixelData(kx, 0); tSora.Apply(false, false); } Vector3 T(int x, int v) { int q = v * kw + x; return Vector3.Lerp(kE[i * kw * kh + q], kE[(i + 1) * kw * kh + q], k); }
            Shader.SetGlobalTexture("_SoraT", tSora); Shader.SetGlobalVector("_Org", W(org, t)); Shader.SetGlobalVector("_Hi", W(mukiHi, Mathf.Tan(Mathf.Clamp(hi, -20, 60) * Mathf.Deg2Rad))); Shader.SetGlobalVector("_HiC", W(hc, 1)); Vector3 Ue(float h) { int j = 0; while (j < kn - 2 && h < ka[j + 1]) j++; return Vector3.Lerp(kHi[j], kHi[j + 1], Mathf.Clamp01((ka[j] - h) / (ka[j] - ka[j + 1]))); } Shader.SetGlobalVector("_HiK", W(Ue(hi + 1.1f) * (1 + 0.35f * Mathf.InverseLerp(2, -2, hi)), 1)); Shader.SetGlobalVector("_HiT", W(Ue(hi + 2.7f) * (1 + 1.2f * Mathf.InverseLerp(4, -2, hi)), 1)); Shader.SetGlobalVector("_SkZ", T(0, kh - 1)); Shader.SetGlobalVector("_SkM", T(kw / 2, kh * 6 / 10)); Shader.SetGlobalVector("_SkH", T(3, 6)); Shader.SetGlobalVector("_SkA", T(kw - 1, 4)); Shader.SetGlobalVector("_AmU", W(u, yoru)); Shader.SetGlobalVector("_AmS", W(y, 1 / ak));
            Shader.SetGlobalVector("_Moya", new Vector4(4.2e-5f * mori, 0.92f, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(6, -0.5f, hi)), ex * teire.x)); Shader.SetGlobalVector("_Tsuki", W(tsuki, tsukiK >= 0 ? tsukiK : Mathf.SmoothStep(0, 1, (yoru - 0.25f) / 0.5f)));
            // 雲の影は、日の低いほど遠くへずれる
            float f = 1500 / Mathf.Max(0.06f, Mathf.Tan(Mathf.Max(hi, 3) * Mathf.Deg2Rad)); Shader.SetGlobalVector("_KumoK", new Vector4(Mathf.Sin(a0) * f - t * 5, Mathf.Cos(a0) * f - t * 2, kumoKage * Mathf.Clamp01(hi / 3), 26000));
            // 人の色：日のあたる所は夕日の色、影は空の色へ寄せる
            float ku = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.10f, 0.72f, yoru)); var am = Color.Lerp(Color.white, new Color(0.64f, 0.55f, 0.70f), ku); am = Color.Lerp(am, new Color(0.90f, 0.69f, 0.52f), cho * ku * 0.85f); foreach (var h in Hero.All) h.ambient = am;      // 昼は原画の色のまま。暮れたら、空のうす紫へ。提灯のそばでは、灯りの色へ
            Shader.SetGlobalVector("_HitoK", new Vector4(1.10f, 0.92f, 0.78f, Mathf.Max((1 - yoru) * 0.55f, cho * 0.35f)));
            var lv = mukiHi; lv.y = Mathf.Max(lv.y, 0.25f); if (yoru > 0.5f) lv = Vector3.Lerp(lv.normalized, new Vector3(tsuki.x, 0.6f, tsuki.z), (yoru - 0.5f) * 2); Look.light = lv.normalized; Look.rim = Color.Lerp(Color.Lerp(new Color(1.30f, 0.86f, 0.48f), new Color(0.92f, 0.36f, 0.42f), yoru), new Color(1.35f, 0.74f, 0.30f), cho); Look.rim2 = Color.Lerp(new Color(0.42f, 0.62f, 1.0f), new Color(0.34f, 0.48f, 1.0f), yoru); Look.rimK = 0.85f; Look.rimK2 = 0.35f;
            if (cam != null) { var r = cam.transform; float sx = Vector3.Dot(Look.light, r.right); float sg = sx >= 0 ? 1 : -1; Look.rimDir = new Vector2(0.80f * sg, 0.60f); Look.rimDir2 = new Vector2(-0.85f * sg, 0.50f); } Look.glow = Mathf.Lerp(0.34f, 0.55f, yoru) * teire.z; Look.threshold = Mathf.Lerp(0.90f, 0.70f, yoru); Look.vignette = 0.16f * teire.w; Look.saturation = 1.06f * teire.y;
        }
    }
}
