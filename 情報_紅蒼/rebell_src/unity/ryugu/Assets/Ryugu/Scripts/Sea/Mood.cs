using UnityEngine;

namespace Ryugu
{
    /// <summary>海の「気分」。水の色・光・にじみ・人物のふちの光を、ひとまとめにした決まり。場面ごとに 1 つ持ち、進むと次の物へとけていく</summary>
    [System.Serializable]
    public struct Mood
    {
        public Color top, mid, low; public float haze, clear; public Color absorb; public float sunGlow, caustic, shaft, reach;
        public Color lit, ambient, rim, rim2; public float rimK, rimK2, glow, vignette, saturation;

        static Color C(float r, float g, float b) { return new Color(r, g, b, 1); }
        public static Mood Lerp(in Mood a, in Mood b, float t)
        {
            t = Mathf.Clamp01(t); Mood m; m.top = Color.Lerp(a.top, b.top, t); m.mid = Color.Lerp(a.mid, b.mid, t); m.low = Color.Lerp(a.low, b.low, t); m.haze = Mathf.Lerp(a.haze, b.haze, t); m.clear = Mathf.Lerp(a.clear, b.clear, t); m.absorb = Color.Lerp(a.absorb, b.absorb, t); m.sunGlow = Mathf.Lerp(a.sunGlow, b.sunGlow, t); m.caustic = Mathf.Lerp(a.caustic, b.caustic, t); m.shaft = Mathf.Lerp(a.shaft, b.shaft, t); m.reach = Mathf.Lerp(a.reach, b.reach, t);
            m.lit = Color.Lerp(a.lit, b.lit, t); m.ambient = Color.Lerp(a.ambient, b.ambient, t); m.rim = Color.Lerp(a.rim, b.rim, t); m.rim2 = Color.Lerp(a.rim2, b.rim2, t); m.rimK = Mathf.Lerp(a.rimK, b.rimK, t); m.rimK2 = Mathf.Lerp(a.rimK2, b.rimK2, t); m.glow = Mathf.Lerp(a.glow, b.glow, t); m.vignette = Mathf.Lerp(a.vignette, b.vignette, t); m.saturation = Mathf.Lerp(a.saturation, b.saturation, t); return m;
        }

        /// <summary>1 朝の草原：金と翡翠</summary>
        public static readonly Mood Meadow = new Mood { reach = 46, lit = C(1.05f, 1.00f, 0.86f), top = C(0.98f, 1.00f, 0.80f), mid = C(0.36f, 0.79f, 0.74f), low = C(0.17f, 0.55f, 0.60f), haze = 0.026f, clear = 7, absorb = C(0.009f, 0.003f, 0.0025f), sunGlow = 0.80f, caustic = 0.62f, shaft = 1.5f, ambient = C(1, 1, 0.99f), rim = C(1.10f, 0.98f, 0.62f), rim2 = C(0.40f, 0.95f, 0.95f), rimK = 0.72f, rimK2 = 0.34f, glow = 0.46f, vignette = 0.12f, saturation = 1.04f };
        /// <summary>2 溶岩の門：群青</summary>
        public static readonly Mood Gate = new Mood { reach = 60, lit = C(0.84f, 0.96f, 1.04f), top = C(0.50f, 0.88f, 0.94f), mid = C(0.11f, 0.42f, 0.66f), low = C(0.05f, 0.21f, 0.44f), haze = 0.027f, clear = 6, absorb = C(0.018f, 0.005f, 0.003f), sunGlow = 0.52f, caustic = 0.62f, shaft = 0.85f, ambient = C(0.90f, 0.95f, 1.02f), rim = C(0.62f, 0.96f, 1.10f), rim2 = C(0.36f, 0.62f, 1.10f), rimK = 0.76f, rimK2 = 0.40f, glow = 0.44f, vignette = 0.16f, saturation = 1.05f };
        /// <summary>3 沈んだ機亀：黒と錆と、赤い警告灯</summary>
        public static readonly Mood Wreck = new Mood { reach = 60, lit = C(0.66f, 0.70f, 0.78f), top = C(0.13f, 0.27f, 0.34f), mid = C(0.055f, 0.115f, 0.165f), low = C(0.03f, 0.05f, 0.08f), haze = 0.040f, clear = 4, absorb = C(0.018f, 0.007f, 0.005f), sunGlow = 0.10f, caustic = 0.06f, shaft = 0.10f, ambient = C(0.70f, 0.76f, 0.88f), rim = C(1.10f, 0.34f, 0.24f), rim2 = C(0.30f, 0.56f, 0.80f), rimK = 0.80f, rimK2 = 0.42f, glow = 0.62f, vignette = 0.30f, saturation = 0.94f };
        /// <summary>4 大潮：金の奔流</summary>
        public static readonly Mood Tide = new Mood { reach = 150, lit = C(1.20f, 1.02f, 0.72f), top = C(1.0f, 0.86f, 0.50f), mid = C(0.42f, 0.60f, 0.62f), low = C(0.10f, 0.27f, 0.46f), haze = 0.021f, clear = 8, absorb = C(0.010f, 0.004f, 0.004f), sunGlow = 1.05f, caustic = 0.60f, shaft = 2.0f, ambient = C(1.0f, 0.97f, 0.94f), rim = C(1.15f, 0.88f, 0.46f), rim2 = C(0.40f, 0.78f, 1.10f), rimK = 0.90f, rimK2 = 0.40f, glow = 0.60f, vignette = 0.16f, saturation = 1.08f };
        /// <summary>5 竜宮：深い藍に、灯</summary>
        public static readonly Mood Palace = new Mood { reach = 200, lit = C(0.60f, 0.68f, 0.98f), top = C(0.13f, 0.27f, 0.56f), mid = C(0.065f, 0.135f, 0.34f), low = C(0.035f, 0.065f, 0.20f), haze = 0.022f, clear = 7, absorb = C(0.013f, 0.006f, 0.003f), sunGlow = 0.12f, caustic = 0.10f, shaft = 0.22f, ambient = C(0.80f, 0.86f, 1.02f), rim = C(1.05f, 0.72f, 0.42f), rim2 = C(0.42f, 0.56f, 1.10f), rimK = 0.74f, rimK2 = 0.44f, glow = 0.70f, vignette = 0.24f, saturation = 1.04f };
        /// <summary>6 水面へ：朝の白金</summary>
        public static readonly Mood Dawn = new Mood { reach = 60, lit = C(1.08f, 1.04f, 0.92f), top = C(1.0f, 0.99f, 0.90f), mid = C(0.56f, 0.86f, 0.90f), low = C(0.24f, 0.60f, 0.74f), haze = 0.024f, clear = 7, absorb = C(0.006f, 0.002f, 0.002f), sunGlow = 1.0f, caustic = 0.9f, shaft = 1.3f, ambient = C(1.02f, 1.01f, 0.99f), rim = C(1.15f, 1.02f, 0.74f), rim2 = C(0.56f, 0.90f, 1.05f), rimK = 0.80f, rimK2 = 0.34f, glow = 0.62f, vignette = 0.10f, saturation = 1.02f };
        /// <summary>大潮の後半：藍色の深み。くらげの光だけが明るい</summary>
        public static readonly Mood Deep = new Mood { reach = 220, lit = C(0.66f, 0.88f, 1.12f), top = C(0.15f, 0.52f, 0.74f), mid = C(0.045f, 0.17f, 0.42f), low = C(0.03f, 0.06f, 0.25f), haze = 0.023f, clear = 8, absorb = C(0.012f, 0.004f, 0.002f), sunGlow = 0.34f, caustic = 0.34f, shaft = 0.95f, ambient = C(0.86f, 0.93f, 1.05f), rim = C(0.52f, 1.02f, 1.18f), rim2 = C(0.98f, 0.48f, 1.02f), rimK = 0.94f, rimK2 = 0.52f, glow = 0.80f, vignette = 0.20f, saturation = 1.10f };
        /// <summary>竜宮に、24 の灯が全部ともったとき</summary>
        public static readonly Mood Lamps = new Mood { reach = 200, lit = C(0.98f, 0.80f, 0.66f), top = C(0.26f, 0.38f, 0.64f), mid = C(0.13f, 0.20f, 0.42f), low = C(0.10f, 0.10f, 0.25f), haze = 0.018f, clear = 9, absorb = C(0.008f, 0.005f, 0.004f), sunGlow = 0.16f, caustic = 0.34f, shaft = 0.34f, ambient = C(0.92f, 0.88f, 0.95f), rim = C(1.22f, 0.86f, 0.50f), rim2 = C(0.46f, 0.62f, 1.12f), rimK = 0.90f, rimK2 = 0.46f, glow = 0.82f, vignette = 0.18f, saturation = 1.08f };
        /// <summary>光へ向かって上がっていくとき。水が、深い紺から、明るい青みどりへ</summary>
        public static readonly Mood Up = new Mood { reach = 110, lit = C(1.00f, 1.02f, 1.00f), top = C(0.50f, 0.95f, 1.00f), mid = C(0.16f, 0.60f, 0.80f), low = C(0.06f, 0.30f, 0.58f), haze = 0.021f, clear = 8, absorb = C(0.010f, 0.003f, 0.002f), sunGlow = 0.80f, caustic = 0.70f, shaft = 1.6f, ambient = C(0.96f, 0.99f, 1.02f), rim = C(1.12f, 1.00f, 0.74f), rim2 = C(0.44f, 0.86f, 1.10f), rimK = 0.82f, rimK2 = 0.40f, glow = 0.60f, vignette = 0.12f, saturation = 1.10f };
        public static readonly Mood[] All = { Meadow, Gate, Wreck, Tide, Palace, Dawn };
    }
}
