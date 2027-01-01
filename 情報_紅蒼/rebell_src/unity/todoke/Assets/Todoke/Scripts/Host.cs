using System.Runtime.InteropServices;
using UnityEngine;

namespace Todoke
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void TodokePoll(float[] to, int n);
        [DllImport("__Internal")] static extern void TodokeOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void TodokeKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string TodokeYomu(string k);
        [DllImport("__Internal")] static extern void TodokeKaku(string k, string v);
        [DllImport("__Internal")] static extern void TodokeYobu(string s);
        public void Poll(float[] a) { TodokePoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { TodokeOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { TodokeKyoku(na, dan); }
        public string Yomu(string k) { return TodokeYomu(k); }
        public void Kaku(string k, string v) { TodokeKaku(k, v); }
        public void Yobu(string na) { TodokeYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("todoke." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("todoke." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
