using System.Runtime.InteropServices;
using UnityEngine;

namespace Siomati
{
    /// <summary>ページ（HTML）とのやりとり。音・曲・覚え書きはページが受けもつ。Unity の画面の中（Editor）では、音は鳴らない</summary>
    public sealed class Host : IPage
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern void SiomatiPoll(float[] to, int n);
        [DllImport("__Internal")] static extern void SiomatiOto(string na, float p, float v, float w, float at);
        [DllImport("__Internal")] static extern void SiomatiKyoku(string na, int dan);
        [DllImport("__Internal")] static extern string SiomatiYomu(string k);
        [DllImport("__Internal")] static extern void SiomatiKaku(string k, string v);
        [DllImport("__Internal")] static extern void SiomatiYobu(string s);
        public void Poll(float[] a) { SiomatiPoll(a, a.Length); }
        public void Oto(string na, float p, float v, float w, float at) { SiomatiOto(na, p, v, w, at); }
        public void Kyoku(string na, int dan) { SiomatiKyoku(na, dan); }
        public string Yomu(string k) { return SiomatiYomu(k); }
        public void Kaku(string k, string v) { SiomatiKaku(k, v); }
        public void Yobu(string na) { SiomatiYobu(na); }
#else
        public void Poll(float[] a) { EditorKeys.Fill(a); }
        public void Oto(string na, float p, float v, float w, float at) { }
        public void Kyoku(string na, int dan) { }
        public string Yomu(string k) { return PlayerPrefs.GetString("siomati." + k, ""); }
        public void Kaku(string k, string v) { PlayerPrefs.SetString("siomati." + k, v); }
        public void Yobu(string na) { }
#endif
    }
}
