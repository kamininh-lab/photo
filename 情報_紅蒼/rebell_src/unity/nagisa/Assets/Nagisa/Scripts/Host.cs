using System.Runtime.InteropServices;
using UnityEngine;

namespace Nagisa
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void NagisaPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void NagisaOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void NagisaKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string NagisaYomu(string k);
        [DllImport("__Internal")] static extern void NagisaKaku(string k, string v);
        [DllImport("__Internal")] static extern void NagisaYobu(string s);
        public void Poll(float[] a) { NagisaPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { NagisaOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { NagisaKyoku(na, dan); }
        public string Yomu(string k) { return NagisaYomu(k); }
        public void Kaku(string k, string v) { NagisaKaku(k, v); }
        public void Yobu(string na) { NagisaYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("nagisa." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("nagisa." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
