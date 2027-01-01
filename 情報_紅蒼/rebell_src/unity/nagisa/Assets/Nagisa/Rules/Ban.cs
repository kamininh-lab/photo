// 盤：四つの皿に積んだ物。下から順にならぶ
using System.Collections.Generic;

namespace Nagisa
{
    public static class Mono
    {
        /// <summary>1〜5 = 星砂、ハイビスカス、ヤドカリ、アダンの実、タカラガイ。6 = 下の殻、7 = 上の殻、8 = 鉄の輪</summary>
        public const int SITA = 6, UE = 7, KANE = 8;
        public static bool Futu(int k) { return k >= 1 && k <= 5; }
        /// <summary>はさんだ数から、生まれる子ガメの数</summary>
        public static int Kame(int n) { return n <= 0 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : 7; }
        /// <summary>卵の大きさ。0 小、1 中、2 大、3 特大</summary>
        public static int Ookisa(int n) { return n <= 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : 3; }
    }

    public sealed class Ban
    {
        public const int RETU = 4, TAKA = 8;
        public readonly List<int>[] k = { new List<int>(), new List<int>(), new List<int>(), new List<int>() };
        public int H(int c) { return k[c].Count; }
        public int Ue(int c) { var l = k[c]; return l.Count == 0 ? 0 : l[l.Count - 1]; }
        public int Takai() { int m = 0; for (int c = 1; c < RETU; c++) if (H(c) > H(m)) m = c; return m; }
        public int Kazu(int v) { int n = 0; foreach (var l in k) foreach (int a in l) if (a == v) n++; return n; }
        /// <summary>いちばん深い下の殻。無ければ -1</summary>
        public int Sita(int c) { return k[c].IndexOf(Mono.SITA); }
        public void Irekae(int g) { var a = k[g]; k[g] = k[g + 1]; k[g + 1] = a; }
    }

    /// <summary>乱数。同じ種なら、同じ順に出る</summary>
    public sealed class Ran { uint s; public Ran(int t) { s = (uint)(t * 2654435761L) ^ 0x9e3779b9u; if (s == 0) s = 7; for (int i = 0; i < 8; i++) R(); } public float R() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s & 0xffffff) / 16777216f; } public int I(int n) { return (int)(R() * n) % n; } }
}
