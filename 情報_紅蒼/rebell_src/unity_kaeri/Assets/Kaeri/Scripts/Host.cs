using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Kaeri
{
    /// <summary>ページとのやりとり。Unity の画面の中では、プロジェクトの Packs フォルダーを読む</summary>
    public static class Host
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern int KaeriAsk(string name);
        [DllImport("__Internal")] static extern void KaeriTake(string name, byte[] to);
        [DllImport("__Internal")] static extern void KaeriPoll(float[] to, int n, float dt);
        [DllImport("__Internal")] static extern void KaeriHud(float[] a, int n);
        [DllImport("__Internal")] static extern void KaeriOn(string s);
        public static byte[] Pack(string name) { int n = KaeriAsk(name); if (n < 0) return null; var b = new byte[n]; KaeriTake(name, b); return b; }
        public static void Poll(float[] to, float dt) { KaeriPoll(to, to.Length, dt); }
        public static void Hud(float[] a) { KaeriHud(a, a.Length); }
        public static void Say(string s) { KaeriOn(s); }
#else
        public static string dir = Path.Combine(Directory.GetCurrentDirectory(), "Packs"); public static System.Action<string> heard; public static System.Action<float[]> keys;
        public static byte[] Pack(string name) { var f = Path.Combine(dir, name); return File.Exists(f) ? File.ReadAllBytes(f) : null; }
        public static void Poll(float[] to, float dt)
        {
            for (int i = 0; i < to.Length; i++) to[i] = 0; if (keys != null) { keys(to); return; } if (!Application.isPlaying) return;
            to[0] = Input.GetAxisRaw("Horizontal"); to[1] = Input.GetAxisRaw("Vertical"); int h = 0, p = 0;
            if (Input.GetKey(KeyCode.Space) || Input.GetKey(KeyCode.LeftShift)) h |= 1; if (Input.GetKeyDown(KeyCode.Space)) p |= 1; if (Input.GetKeyDown(KeyCode.J)) p |= 2; if (Input.GetKeyDown(KeyCode.K)) p |= 4; to[2] = p; to[3] = h;
        }
        public static void Hud(float[] a) { }
        public static void Say(string s) { if (heard != null) heard(s); }
#endif
    }
}
