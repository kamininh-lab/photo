using System.Runtime.InteropServices;
using UnityEngine;

namespace Hama
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void HamaPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void HamaOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void HamaKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string HamaYomu(string k);
        [DllImport("__Internal")] static extern void HamaKaku(string k, string v);
        [DllImport("__Internal")] static extern void HamaYobu(string s);
        public void Poll(float[] a) { HamaPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { HamaOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { HamaKyoku(na, dan); }
        public string Yomu(string k) { return HamaYomu(k); }
        public void Kaku(string k, string v) { HamaKaku(k, v); }
        public void Yobu(string na) { HamaYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("hama." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("hama." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
