using UnityEngine;

namespace Akari
{
    /// <summary>島と海の面。見る人を中心にした、外ほど粗い 8 重の輪（1 回で全部描く）。高さは塗りの中で読む</summary>
    public sealed class ShimaView
    {
        public readonly Material m; readonly MeshRenderer r; readonly Vector4[] c = new Vector4[8]; readonly int n;
        public ShimaView(System.Func<string, Shader> sh, System.Func<string, bool, Texture> pic, Chiri ch, int half)
        {
            n = half; m = new Material(sh("Akari/Shima")) { hideFlags = HideFlags.HideAndDontSave }; G("_Taka", ch.tTaka); G("_Nor", ch.tNor); G("_Riku", pic("riku.avif", false)); G("_Kage", pic("kage.avif", false)); G("_Kome", pic("kome.avif", true)); G("_Asa", pic("asa.avif", false)); G("_Juka", Juka.Tsukuru(half < 60)); G("_Nami", pic("nami.avif", true)); G("_Nami2", pic("nami2.avif", true)); G("_Mura", pic("mura.avif", true)); G("_Niji", pic("niji.avif", false));
            var k = new Kata(); int w = n * 2 + 1; for (int l = 0; l < 8; l++) { int o = k.nv; for (int z = -n; z <= n; z++) for (int x = -n; x <= n; x++) k.Add(new Vector3(x, l, z), default, default); int a = l == 0 ? 0 : n / 2 - 2; for (int z = -n; z < n; z++) for (int x = -n; x < n; x++) { if (x >= -a && x < a && z >= -a && z < a) continue; int q = o + (z + n) * w + x + n; if (((x + z) & 1) == 0) { k.Tri(q, q + w, q + w + 1); k.Tri(q, q + w + 1, q + 1); } else { k.Tri(q, q + w, q + 1); k.Tri(q + 1, q + w, q + w + 1); } } }
            r = Kata.Oku("島と海", k.Make("shima", Kata.ZENBU), m);
        }
        public static void G(string n, Texture t) { Shader.SetGlobalTexture(n, t); }
        public void Tick(Vector3 cam)
        {
            float s = 8; for (int l = 0; l < 8; l++, s *= 2) { float q = s * 2; c[l] = new Vector4(Mathf.Floor(cam.x / q + 0.5f) * q, Mathf.Floor(cam.z / q + 0.5f) * q, s, 0); } Shader.SetGlobalVectorArray("_Clip", c); Shader.SetGlobalVector("_ClipN", new Vector4(n, 0, 0, 0));
        }
    }
}
