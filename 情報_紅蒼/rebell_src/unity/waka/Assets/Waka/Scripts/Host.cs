using System.Runtime.InteropServices;
using UnityEngine;

namespace Waka
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void WakaPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void WakaOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void WakaKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string WakaYomu(string k);
        [DllImport("__Internal")] static extern void WakaKaku(string k, string v);
        [DllImport("__Internal")] static extern void WakaYobu(string s);
        public void Poll(float[] a) { WakaPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { WakaOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { WakaKyoku(na, dan); }
        public string Yomu(string k) { return WakaYomu(k); }
        public void Kaku(string k, string v) { WakaKaku(k, v); }
        public void Yobu(string na) { WakaYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("waka." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("waka." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
