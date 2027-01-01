using UnityEngine;

namespace Akari
{
    /// <summary>島と海の面。見る人を中心にした、外ほど粗い 8 重の輪（1 回で全部描く）。高さは塗りの中で読む</summary>
    public sealed class ShimaView
    {
        public readonly Material m; readonly MeshRenderer r; readonly Vector4[] c = new Vector4[8]; readonly int n; readonly Texture2D[] yori; static readonly Vector3[] YP = { new Vector3(60150, 50650, 2048), new Vector3(39400, 45600, 2048), new Vector3(20900, 19600, 2048) };
        public ShimaView(System.Func<string, Shader> sh, System.Func<string, bool, Texture2D> pic, Chiri ch, int half)
        {
            n = half; m = new Material(sh("Akari/Shima")) { hideFlags = HideFlags.HideAndDontSave }; G("_Taka", ch.tTaka); G("_Nor", ch.tNor); G("_Riku", pic("riku.jpg", false)); G("_Kage", pic("kage.jpg", false)); G("_Soko", pic("soko.jpg", false)); G("_Asa", pic("asa.jpg", false)); G("_Mori", pic("mori.png", true)); G("_Nami", pic("nami.png", true)); G("_Nami2", pic("nami2.png", true)); G("_Mura", pic("mura.jpg", true)); G("_Niji", pic("niji.jpg", false)); yori = new[] { pic("yori_kuko.jpg", false), pic("yori_naze.jpg", false), pic("yori_koniya.jpg", false) };
            var k = new Kata(); int w = n * 2 + 1; for (int l = 0; l < 8; l++) { int o = k.nv; for (int z = -n; z <= n; z++) for (int x = -n; x <= n; x++) k.Add(new Vector3(x, l, z), default, default); int a = l == 0 ? 0 : n / 2 - 1; for (int z = -n; z < n; z++) for (int x = -n; x < n; x++) { if (x >= -a && x < a && z >= -a && z < a) continue; int q = o + (z + n) * w + x + n; if (((x + z) & 1) == 0) { k.Tri(q, q + w, q + w + 1); k.Tri(q, q + w + 1, q + 1); } else { k.Tri(q, q + w, q + 1); k.Tri(q + 1, q + w, q + w + 1); } } }
            r = Kata.Oku("島と海", k.Make("shima", Kata.ZENBU), m);
        }
        public static void G(string n, Texture t) { Shader.SetGlobalTexture(n, t); }
        public void Tick(Vector3 cam)
        {
            float s = 8; for (int l = 0; l < 8; l++, s *= 2) { float q = s * 2; c[l] = new Vector4(Mathf.Floor(cam.x / q + 0.5f) * q, Mathf.Floor(cam.z / q + 0.5f) * q, s, 0); } Shader.SetGlobalVectorArray("_Clip", c); Shader.SetGlobalVector("_ClipN", new Vector4(n, 0, 0, 0));
            int b = 0; float d = 1e9f; for (int i = 0; i < 3; i++) { float e = Mathf.Abs(cam.x - YP[i].x) + Mathf.Abs(cam.z - YP[i].y); if (e < d) { d = e; b = i; } } G("_Yori", yori[b]); Shader.SetGlobalVector("_YoriP", new Vector4(YP[b].x, YP[b].y, YP[b].z, Mathf.Clamp01((20000 - d) / 4000)));
        }
    }
}
