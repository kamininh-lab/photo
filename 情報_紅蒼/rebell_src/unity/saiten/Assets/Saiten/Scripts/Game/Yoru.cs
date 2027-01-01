using UnityEngine;

namespace Saiten
{
    /// <summary>夜の光の決まり：二つの月、空と海の色、夜明け。塗り（Yoru.hlsl）へ、毎コマわたす</summary>
    public static class Yoru
    {
        static int I(string s) { return Shader.PropertyToID(s); } static readonly int aoi = I("_AoiD"), aka = I("_AkaD"), fx = I("_SoraFx"), L = I("_TsukiL"), C = I("_TsukiC"), sa = I("_SoraA"), sb = I("_SoraB"), ka = I("_Kasumi"), ks = I("_KasumiS"), hp = I("_HiP"), hc = I("_HiC"), nami = I("_Nami"), kp = I("_KageP"), mk = I("_MadoK");
        /// <summary>青い月（西の海の上）と、紅い月（小さく、遠く）の向き</summary>
        public static Vector3 aoiD = new Vector3(-0.34f, 0.30f, -0.90f).normalized, akaD = new Vector3(0.52f, 0.40f, -0.76f).normalized; public static float aoiR = 0.135f, akaR = 0.030f;
        /// <summary>夜明け 0〜1、東の海に立つ月の門の光 0〜1、水面の高さ</summary>
        public static float akegata, machi, mado, mon = 0.55f, sui = Shima.SUI; public static readonly Vector4[] hiP = new Vector4[4], hiC = new Vector4[4], wa = new Vector4[8]; public static float kage = 0.92f; public static bool kageOn = true;
        /// <summary>月の光。月は低いが、光は少し高い所から当てる（影が長くなりすぎないように）</summary>
        /// <summary>腹の中（機関室）の光：上の灯と、下の炉の赤い照り返し</summary>
        public static bool naka; public static float ro = 1;
        public static Vector3 Light { get { if (naka) return new Vector3(-0.42f, 0.78f, -0.46f).normalized; return Vector3.Lerp(new Vector3(aoiD.x * 1.15f, 0.62f, aoiD.z).normalized, new Vector3(0.10f, 0.32f, 0.94f).normalized, Mathf.SmoothStep(0, 1, akegata)).normalized; } }
        public static void Set(float time)
        {
            float D = akegata; var l = Light; if (naka) { NakaSet(time, l); return; } Shader.SetGlobalVector(aoi, new Vector4(aoiD.x, aoiD.y, aoiD.z, aoiR)); Shader.SetGlobalVector(aka, new Vector4(akaD.x, akaD.y, akaD.z, akaR)); Shader.SetGlobalVector(fx, new Vector4(time, D, mon, machi)); Shader.SetGlobalVector(mk, new Vector4(mado, 0, 0, 0)); Shader.SetGlobalVector(L, new Vector4(l.x, l.y, l.z, 1)); Shader.SetGlobalVector(C, Vector4.Lerp(new Vector4(0.52f, 0.68f, 0.98f, 1), new Vector4(1.06f, 0.80f, 0.62f, 1), D)); Shader.SetGlobalVector(sa, Vector4.Lerp(new Vector4(0.20f, 0.25f, 0.50f, 1), new Vector4(0.52f, 0.50f, 0.70f, 1), D)); Shader.SetGlobalVector(sb, Vector4.Lerp(new Vector4(0.10f, 0.15f, 0.30f, 1), new Vector4(0.42f, 0.34f, 0.40f, 1), D));
            Shader.SetGlobalVector(ka, Vector4.Lerp(new Vector4(0.115f, 0.185f, 0.420f, 0.0021f), new Vector4(0.80f, 0.60f, 0.66f, 0.0020f), D)); Shader.SetGlobalVector(ks, new Vector4(26, 1.5f, 0.0010f, sui)); Shader.SetGlobalVectorArray(hp, hiP); Shader.SetGlobalVectorArray(hc, hiC); Shader.SetGlobalVectorArray(nami, wa); Shader.SetGlobalVector(kp, new Vector4(1f / KageSize, kage, 0.35f, kageOn ? 1 : 0));
        }
        static void NakaSet(float time, Vector3 l)
        {
            float f = ro * (0.94f + 0.06f * Mathf.Sin(time * 5.3f) * Mathf.Sin(time * 3.1f + 1)); Shader.SetGlobalVector(aoi, new Vector4(0, -1, 0, 0.01f)); Shader.SetGlobalVector(aka, new Vector4(0, -1, 0, 0.01f)); Shader.SetGlobalVector(fx, new Vector4(time, 1, 0, 0)); Shader.SetGlobalVector(L, new Vector4(l.x, l.y, l.z, 0.55f)); Shader.SetGlobalVector(C, new Vector4(1.00f, 0.78f, 0.56f, 1)); Shader.SetGlobalVector(sa, new Vector4(0.10f, 0.17f, 0.27f, 1)); Shader.SetGlobalVector(sb, new Vector4(0.90f * f, 0.30f * f, 0.12f * f, 1));
            Shader.SetGlobalVector(ka, new Vector4(0.20f * f, 0.066f * f, 0.050f, 0.0085f)); Shader.SetGlobalVector(ks, new Vector4(12, -5.0f, 0.0075f, -999)); Shader.SetGlobalVectorArray(hp, hiP); Shader.SetGlobalVectorArray(hc, hiC); Shader.SetGlobalVectorArray(nami, wa); Shader.SetGlobalVector(kp, new Vector4(1f / KageSize, kage, 0.35f, 0));
        }
        /// <summary>人のふちの光：月のある側だけを光らせる。月が人の向こうにあるほど、左右の両方へひらく</summary>
        public static void Fuchi(Camera cam)
        {
            var l = Light; Look.light = l; var v = cam.worldToCameraMatrix.MultiplyVector(l); float n = Mathf.Sqrt(v.x * v.x + v.y * v.y); var d = n > 0.05f ? new Vector2(v.x / n, v.y / n) : new Vector2(0, 1); d = new Vector2(d.x, d.y * 0.45f).normalized; float o = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.35f, -0.75f, v.z)) * 1.35f, c = Mathf.Cos(o), s = Mathf.Sin(o);
            Look.rimDir = new Vector2(d.x * c - d.y * s, d.x * s + d.y * c); Look.rimDir2 = new Vector2(d.x * c + d.y * s, -d.x * s + d.y * c); Look.rim = Color.Lerp(new Color(0.66f, 0.82f, 1.0f), new Color(1.0f, 0.90f, 0.72f), akegata); Look.rimGlow = Color.Lerp(new Color(0.24f, 0.36f, 0.92f, 0.34f), new Color(1.0f, 0.52f, 0.34f, 0.34f), akegata); Look.rimK = 0.80f; if (naka) { Look.rim = new Color(1.0f, 0.80f, 0.60f); Look.rimGlow = new Color(1.0f, 0.36f, 0.20f, 0.36f); Look.rimK = 0.75f; }
        }
        public static int KageSize = 2048;
        /// <summary>水の輪を 1 つ足す（いちばん古い物と入れかえる）</summary>
        public static void Hamon(Vector3 p, float power) { int o = 0; for (int i = 1; i < wa.Length; i++) if (wa[i].w <= 0 || wa[i].z > wa[o].z && wa[o].w > 0) o = i; wa[o] = new Vector4(p.x, p.z, 0, power); }
        public static void Tick(float dt) { for (int i = 0; i < wa.Length; i++) if (wa[i].w > 0) { wa[i].z += dt; if (wa[i].z > 6) wa[i] = Vector4.zero; } }
    }
}
