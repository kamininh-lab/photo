using System.Runtime.InteropServices;
using UnityEngine;

namespace Raji
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void RajiPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void RajiOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void RajiKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string RajiYomu(string k);
        [DllImport("__Internal")] static extern void RajiKaku(string k, string v);
        [DllImport("__Internal")] static extern void RajiYobu(string s);
        public void Poll(float[] a) { RajiPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { RajiOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { RajiKyoku(na, dan); }
        public string Yomu(string k) { return RajiYomu(k); }
        public void Kaku(string k, string v) { RajiKaku(k, v); }
        public void Yobu(string na) { RajiYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("raji." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("raji." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
