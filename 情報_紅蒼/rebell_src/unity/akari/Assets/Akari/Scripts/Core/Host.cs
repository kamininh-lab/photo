using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Akari
{
    /// <summary>ページとのやりとり。Unity の画面の中（Editor）では、プロジェクトの Packs フォルダーを読む</summary>
    public static class Host
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern int AkariAsk(string name);
        [DllImport("__Internal")] static extern void AkariTake(string name, byte[] to);
        [DllImport("__Internal")] static extern void AkariPoll(float[] to, int n, float dt);
        [DllImport("__Internal")] static extern void AkariHud(float[] a, int n);
        [DllImport("__Internal")] static extern void AkariOn(string s);
        [DllImport("__Internal")] static extern int AkariE(string name, int max);
        [DllImport("__Internal")] static extern int AkariEToru(string name, int tex);
        [DllImport("__Internal")] static extern int AkariFuda(string hako, int key, int tex, int x, int y, int px);
        [DllImport("__Internal")] static extern int AkariFace(int who, string name, int tex, float dt);
        public static byte[] Pack(string name) { int n = AkariAsk(name); if (n < 0) return null; var b = new byte[n]; AkariTake(name, b); return b; }
        /// <summary>絵。ほどくのはブラウザー。Unity の側には、写しを持たない</summary>
        public static Texture E(string n, bool kuri, int an, int max)
        {
            int q = AkariE(n, max); if (q < 0) throw new System.Exception("無い " + n); var t = new RenderTexture(q & 0xffff, q >> 16, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) { name = n, hideFlags = HideFlags.HideAndDontSave, useMipMap = true, autoGenerateMips = false, wrapMode = kuri ? TextureWrapMode.Repeat : TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = an }; t.Create(); AkariEToru(n, (int)t.GetNativeTexturePtr()); return t;
        }
        /// <summary>地面の写真の札 1 枚を、rt の (x, y) へ写す。-1 無い、0 まだ、1 写した</summary>
        public static int Fuda(string hako, int key, RenderTexture rt, int x, int y, int px) { return AkariFuda(hako, key, (int)rt.GetNativeTexturePtr(), x, y, px); }
        public static void Poll(float[] to, float dt) { AkariPoll(to, to.Length, dt); }
        public static void Hud(float[] a) { AkariHud(a, a.Length); }
        public static void Say(string s) { AkariOn(s); }
        public static bool Face(int who, string name, Texture2D tex, float dt) { return AkariFace(who, name, (int)tex.GetNativeTexturePtr(), dt) != 0; }
#else
        public static string dir = Path.Combine(Directory.GetCurrentDirectory(), "Packs"); public static System.Action<float[]> bot; public static System.Action<string> heard; static readonly string[] face = new string[4];
        public static byte[] Pack(string name) { var f = Path.Combine(dir, name); return File.Exists(f) ? File.ReadAllBytes(f) : null; }
        public static Texture E(string n, bool kuri, int an, int max) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, true, true) { name = n, hideFlags = HideFlags.HideAndDontSave, wrapMode = kuri ? TextureWrapMode.Repeat : TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = an }; var b = Pack(n); if (b == null) throw new System.Exception("無い " + n); t.LoadImage(b, true); return t; }
        // Editor では、札を絵にして、写すだけの塗り（Haru）で貼る
        static readonly System.Collections.Generic.Dictionary<string, byte[]> hk = new System.Collections.Generic.Dictionary<string, byte[]>(); static Material mh; static UnityEngine.Rendering.CommandBuffer cb; static Texture2D fu;
        public static int Fuda(string hako, int key, RenderTexture rt, int x, int y, int px)
        {
            if (!hk.TryGetValue(hako, out var b)) hk[hako] = b = Pack(hako + ".bin"); if (b == null) return -1; int n = System.BitConverter.ToInt32(b, 0), o = -1, l = 0; for (int i = 0; i < n; i++) if (System.BitConverter.ToInt32(b, 4 + i * 12) == key) { o = System.BitConverter.ToInt32(b, 8 + i * 12); l = System.BitConverter.ToInt32(b, 12 + i * 12); } if (o < 0) return -1;
            if (mh == null) { mh = new Material(Shader.Find("Hidden/Akari/Haru")) { hideFlags = HideFlags.HideAndDontSave }; cb = new UnityEngine.Rendering.CommandBuffer { name = "fuda" }; } var e = new byte[l]; System.Buffer.BlockCopy(b, o, e, 0, l); if (fu != null) Object.Destroy(fu); fu = new Texture2D(2, 2, TextureFormat.RGBA32, false, true) { name = "fuda", hideFlags = HideFlags.HideAndDontSave, wrapMode = TextureWrapMode.Clamp }; fu.LoadImage(e, true); mh.SetTexture("_Src", fu); cb.Clear(); cb.SetRenderTarget(rt); cb.SetViewport(new Rect(x, y, px, px)); cb.DrawProcedural(Matrix4x4.identity, mh, 0, MeshTopology.Triangles, 3); Graphics.ExecuteCommandBuffer(cb); return 1;
        }
        public static void Poll(float[] to, float dt) { for (int i = 0; i < to.Length; i++) to[i] = 0; if (bot != null) bot(to); else EditorKeys.Fill(to, dt); }
        public static System.Action<float[]> hudKiku; public static void Hud(float[] a) { if (hudKiku != null) hudKiku(a); }
        public static void Say(string s) { if (heard != null) heard(s); }
        public static bool Face(int who, string name, Texture2D tex, float dt) { if (face[who] == name) return false; face[who] = name; var b = Pack((who % 2 == 0 ? "face_" : "over_") + name + ".png"); if (b != null) tex.LoadImage(b, false); return true; }
#endif
    }
}
