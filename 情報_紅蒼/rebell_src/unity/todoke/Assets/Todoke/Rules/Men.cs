// 一つの面の形。字の地図から読む
//   # ふさがった所（家・木）　. 道　S はじまり　G 行き先　= 低い石垣（とびこえる）　a b ガジュマルの根の抜け道（同じ字どうし）　~ 潮の道
//   どの家の戸口かは toguti（x,y）、星砂は suna、見回りは mawari（通る順。はしまで行くと、はじめへもどる輪）
using System;
using System.Collections.Generic;

namespace Todoke
{
    public sealed partial class Men
    {
        public int no, w, h; public string na; public string[] ji; public int[] toguti, suna, kotae; public int[][] mawari; public bool asa; public int S, G, miti;      // miti = 歩ける所の数
        public int[] net;      // 抜け道の相手（-1 = 無し）
        public Men(int no, string na, string chizu, string toguti, string suna, string mawari, string kotae, bool asa = false)
        {
            this.no = no; this.na = na; this.asa = asa; ji = chizu.Split('/'); h = ji.Length; w = ji[0].Length; net = new int[w * h]; var p = new Dictionary<char, int>();
            for (int i = 0; i < w * h; i++) { net[i] = -1; char c = Ji(i); if (c == 'S') S = i; if (c == 'G') G = i; if (c != '#' && c != '=') miti++; if (c == 'a' || c == 'b') { int q; if (p.TryGetValue(c, out q)) { net[i] = q; net[q] = i; } else p[c] = i; } }
            this.toguti = Yomu(toguti); this.suna = Yomu(suna); var m = new List<int[]>(); foreach (var s in mawari.Split('|')) if (s != "") m.Add(Yomu(s)); this.mawari = m.ToArray(); this.kotae = new int[kotae.Length]; for (int i = 0; i < kotae.Length; i++) this.kotae[i] = "URDL".IndexOf(kotae[i]);
        }
        int[] Yomu(string s) { if (s == "") return new int[0]; var a = s.Split(' '); var o = new int[a.Length]; for (int i = 0; i < a.Length; i++) { var b = a[i].Split(','); o[i] = int.Parse(b[0]) + int.Parse(b[1]) * w; } return o; }
        public char Ji(int i) { return ji[i / w][i % w]; }
    }
}
