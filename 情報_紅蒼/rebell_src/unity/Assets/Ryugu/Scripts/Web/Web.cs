using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Ryugu
{
    /// <summary>押す物の名前（ページの link.js と同じ並び）</summary>
    public enum Key { Stroke = 0, Act = 1, Swap = 2, Up = 3, Down = 4, Menu = 5, Look = 6 }

    /// <summary>1 コマ分の操作</summary>
    public struct Controls
    {
        /// <summary>左右と前後（−1〜1）</summary>
        public Vector2 stick;
        /// <summary>見まわし（ラジアン。x = 右, y = 下）、z = 近く・遠く</summary>
        public Vector3 look;
        public int hold, hit;
        /// <summary>0 = キーボード, 1 = パッド, 2 = 指</summary>
        public int kind;
        public bool Hold(Key k) { return (hold >> (int)k & 1) != 0; }
        public bool Hit(Key k) { return (hit >> (int)k & 1) != 0; }
    }

    /// <summary>ページからの言いつけ（c = 名前。ほかは、いる物だけ）</summary>
    [Serializable] public sealed class Order { public string c = "", id = "", who = "", s = ""; public float v, w; public int n; }

    /// <summary>ページとの橋。字・音・操作・顔の絵は、ページの側が持っている。この部品の付いた物の名前は「Web」でなければならない</summary>
    public sealed class Web : MonoBehaviour
    {
        public static Web I;
        /// <summary>ページからの言いつけが来たとき</summary>
        public static event Action<Order> Heard;
        /// <summary>検査や下見のとき、ページの代わりに操作を入れる</summary>
        public static Func<float, Controls> Fake;
        /// <summary>送った知らせ（検査で読む）</summary>
        public static readonly List<string> Sent = new List<string>();

        const int IN = 12; readonly float[] buf = new float[IN]; Texture2D[] face = new Texture2D[2];

#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void RyuguSend(string json);
        [DllImport("__Internal")] static extern void RyuguPoll(float[] buf, int n, float dt);
        [DllImport("__Internal")] static extern void RyuguHud(float[] buf, int n);
        [DllImport("__Internal")] static extern int RyuguFace(int tex, int who, string name, float dt);
#else
        static void RyuguSend(string json) { Sent.Add(json); }
        static void RyuguPoll(float[] buf, int n, float dt) { Array.Clear(buf, 0, n); }
        static void RyuguHud(float[] buf, int n) { }
        static int RyuguFace(int tex, int who, string name, float dt) { return 0; }
#endif
        void Awake()
        {
            I = this;
#if UNITY_WEBGL && !UNITY_EDITOR
            WebGLInput.captureAllKeyboardInput = false;      // キーは、ページの側だけで読む。Unity が受けると、Enter でボタンが押せず、Tab で選べなくなる
#endif
        }
        void OnDestroy() { foreach (var t in face) if (t != null) Destroy(t); if (I == this) I = null; }

        /// <summary>知らせを送る。more は「,"名前":値」の形</summary>
        public static void Send(string name, string more = "") { RyuguSend("{\"e\":\"" + name + "\"" + more + "}"); }
        public static string S(string key, string v) { return ",\"" + key + "\":\"" + v.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n") + "\""; }
        public static string N(string key, double v) { return ",\"" + key + "\":" + v.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture); }

        // ページから呼ばれる（SendMessage）
        public void Call(string json) { var o = JsonUtility.FromJson<Order>(json); if (o != null) Heard?.Invoke(o); }

        public static Controls Poll(float dt)
        {
            if (Fake != null) return Fake(dt); if (I == null) return default; var b = I.buf; RyuguPoll(b, IN, dt);
            return new Controls { stick = new Vector2(b[0], b[1]), look = new Vector3(b[2], b[3], b[4]), hold = (int)b[5], hit = (int)b[6], kind = (int)b[7] };
        }
        public static void Hud(float[] v) { RyuguHud(v, v.Length); }

        /// <summary>顔の絵を、その人の表情に合わせて描きなおす（描くのはページの face.js）</summary>
        public void Face(int who, Hero h, string name, float dt)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            if (h == null || h.Model == null) return; var t = face[who];
            if (t == null) { t = face[who] = new Texture2D(512, 512, TextureFormat.RGBA32, true, true) { name = "face " + who, wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 8 }; t.Apply(true, true); }
            if (RyuguFace((int)t.GetNativeTexturePtr(), who, name, dt) != 0) h.Model.FaceTexture(t);
#endif
        }
    }
}
