using System.Runtime.InteropServices;
using UnityEngine;

namespace Haizen
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void HaizenPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void HaizenOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void HaizenKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string HaizenYomu(string k);
        [DllImport("__Internal")] static extern void HaizenKaku(string k, string v);
        [DllImport("__Internal")] static extern void HaizenYobu(string s);
        public void Poll(float[] a) { HaizenPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { HaizenOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { HaizenKyoku(na, dan); }
        public string Yomu(string k) { return HaizenYomu(k); }
        public void Kaku(string k, string v) { HaizenKaku(k, v); }
        public void Yobu(string na) { HaizenYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("haizen." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("haizen." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
