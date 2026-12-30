using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Tsuru
{
    /// <summary>ページとのやりとり。Unity の画面の中（Editor）では、プロジェクトの Packs フォルダーを読む</summary>
    public static class Host
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern int TsuruAsk(string name);
        [DllImport("__Internal")] static extern void TsuruTake(string name, byte[] to);
        [DllImport("__Internal")] static extern void TsuruPoll(float[] to, int n, float dt);
        [DllImport("__Internal")] static extern void TsuruHud(float[] a, int n);
        [DllImport("__Internal")] static extern void TsuruOn(string s);
        [DllImport("__Internal")] static extern int TsuruFace(int who, string name, int tex, float dt);
        public static byte[] Pack(string name) { int n = TsuruAsk(name); if (n < 0) return null; var b = new byte[n]; TsuruTake(name, b); return b; }
        public static void Poll(float[] to, float dt) { TsuruPoll(to, to.Length, dt); }
        public static void Hud(float[] a) { TsuruHud(a, a.Length); }
        public static void Say(string s) { TsuruOn(s); }
        public static bool Face(int who, string name, Texture2D tex, float dt) { return TsuruFace(who, name, (int)tex.GetNativeTexturePtr(), dt) != 0; }
#else
        public static string dir = Path.Combine(Directory.GetCurrentDirectory(), "Packs"); public static System.Action<float[]> bot; public static System.Action<string> heard; static readonly string[] face = new string[2];
        public static byte[] Pack(string name) { var f = Path.Combine(dir, name); return File.Exists(f) ? File.ReadAllBytes(f) : null; }
        public static void Poll(float[] to, float dt) { for (int i = 0; i < to.Length; i++) to[i] = 0; if (bot != null) bot(to); }
        public static void Hud(float[] a) { }
        public static void Say(string s) { if (heard != null) heard(s); }
        public static bool Face(int who, string name, Texture2D tex, float dt) { if (face[who] == name) return false; face[who] = name; var b = Pack("face_" + name + ".png"); if (b != null) tex.LoadImage(b, false); return true; }
#endif
    }
}
