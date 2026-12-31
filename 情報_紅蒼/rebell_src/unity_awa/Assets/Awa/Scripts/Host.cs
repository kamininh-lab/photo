using System.Runtime.InteropServices;
using UnityEngine;

namespace Awa
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void AwaPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void AwaOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void AwaKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string AwaYomu(string k);
        [DllImport("__Internal")] static extern void AwaKaku(string k, string v);
        [DllImport("__Internal")] static extern void AwaYobu(string s);
        public void Poll(float[] a) { AwaPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { AwaOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { AwaKyoku(na, dan); }
        public string Yomu(string k) { return AwaYomu(k); }
        public void Kaku(string k, string v) { AwaKaku(k, v); }
        public void Yobu(string na) { AwaYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("awa." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("awa." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
