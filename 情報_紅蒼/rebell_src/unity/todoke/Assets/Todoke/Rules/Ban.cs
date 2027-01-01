// 遊びの決まり。UnityEngine は使わない。一歩ごとに、ぜんぶが一度だけ動く
using System;
using System.Collections.Generic;

namespace Todoke
{
    public enum Kekka { Dame, Tomaru, Mitukaru, Mada, Susumu, Tuita }      // 進めない、ふさがっている、見回りと出会う、とどけ終わっていない、進んだ、着いた
    public sealed class Ban
    {
        public const int SIO = 3;      // 潮は、3 歩ごとに満ち引きする
        public static readonly int[] DX = { 0, 1, 0, -1 }, DY = { -1, 0, 1, 0 };
        public readonly Men m; public readonly bool[] ato; public readonly List<int> miti = new List<int>(), te = new List<int>(); public int ima, ho;
        public Ban(Men m) { this.m = m; ato = new bool[m.w * m.h]; ima = m.S; ato[ima] = true; miti.Add(ima); }
        public static bool Hiku(int ho) { return ho / SIO % 2 == 0; }      // 引いている（通れる）
        public int Mawari(int k, int ho) { var p = m.mawari[k]; return p[ho % p.Length]; }
        /// <summary>そちらへ行くと、どこに着くか。tobi = 石垣をとぶ、-1 = 行けない。抜け道は、入り口の場所を返す</summary>
        public int Saki(int i, int d, out bool tobi)
        {
            tobi = false; int x = i % m.w + DX[d], y = i / m.w + DY[d]; while (x >= 0 && y >= 0 && x < m.w && y < m.h && m.Ji(y * m.w + x) == '=') { tobi = true; x += DX[d]; y += DY[d]; } if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.Ji(y * m.w + x) == '#') return -1; return y * m.w + x;
        }
        public Kekka Miru(int d, out int iri, out int saki, out bool tobi)
        {
            iri = saki = Saki(ima, d, out tobi); if (iri < 0) return Kekka.Dame; if (m.net[iri] >= 0) saki = m.net[iri]; if (ato[iri] || ato[saki]) return Kekka.Tomaru; if (m.Ji(iri) == '~' && !Hiku(ho)) return Kekka.Tomaru; if (iri == m.G && Nokori > 0) return Kekka.Mada;
            for (int k = 0; k < m.mawari.Length; k++) { int a = Mawari(k, ho), b = Mawari(k, ho + 1); if (b == saki || b == iri || a == iri && b == ima) return Kekka.Mitukaru; } return iri == m.G ? Kekka.Tuita : Kekka.Susumu;
        }
        public Kekka Aruku(int d) { int a, b; bool t; var k = Miru(d, out a, out b, out t); if (k >= Kekka.Susumu) { ato[a] = ato[b] = true; ima = b; miti.Add(b); te.Add(d); ho++; } return k; }
        public bool Modoru() { if (te.Count == 0) return false; int d = te[te.Count - 1], mae = miti[miti.Count - 2]; bool t; ato[ima] = false; ato[Saki(mae, d, out t)] = false; miti.RemoveAt(miti.Count - 1); te.RemoveAt(te.Count - 1); ima = mae; ho--; return true; }
        public int Nokori { get { int n = 0; foreach (int i in m.toguti) if (!ato[i]) n++; return n; } }
        public int Suna { get { int n = 0; foreach (int i in m.suna) if (ato[i]) n++; return n; } }
        public int Aruita { get { int n = 0; foreach (bool a in ato) if (a) n++; return n; } }
        public bool Tuita { get { return ima == m.G; } }
        /// <summary>しるし：0 とどけた、1 星砂ぜんぶ、2 道ぜんぶ</summary>
        public bool Hosi(int k) { return Tuita && (k == 0 || k == 1 && Suna == m.suna.Length || k == 2 && Aruita == m.miti); }
        // ---- 手がかり：いまの所から、のこりの道ぜんぶ（だめなら、戸口ぜんぶ）を通って着く道をさがす ----
        int kazu; bool Mitukeru(bool zenbu, int cap)
        {
            if (Tuita) return !zenbu || Aruita == m.miti; if (++kazu > cap || Tumari(zenbu)) return false; for (int d = 0; d < 4; d++) { if (Aruku(d) < Kekka.Susumu) continue; if (Mitukeru(zenbu, cap)) return true; Modoru(); } return false;
        }
        /// <summary>まだの道（zenbu）か、まだの戸口と行き先に、もう届かない</summary>
        bool Tumari(bool zenbu)
        {
            var v = new bool[ato.Length]; var q = new Stack<int>(); q.Push(ima); v[ima] = true; int n = 0; bool t; while (q.Count > 0) { int i = q.Pop(); for (int d = 0; d < 4; d++) { int s = Saki(i, d, out t); if (s < 0 || v[s] || ato[s]) continue; v[s] = true; n++; int z = m.net[s]; if (z >= 0) { if (v[z] || ato[z]) continue; v[z] = true; n++; q.Push(z); } else q.Push(s); } }
            if (zenbu) return n < m.miti - Aruita; if (!v[m.G]) return true; foreach (int i in m.toguti) if (!ato[i] && !v[i]) return true; return false;
        }
        /// <summary>これからの向きの列。null = もう着けない</summary>
        public List<int> Sagasu(bool zenbu, int cap = 60000) { kazu = 0; int n = te.Count; if (!Mitukeru(zenbu, cap)) return null; var o = te.GetRange(n, te.Count - n); while (te.Count > n) Modoru(); return o; }
        public bool Ugokeru { get { for (int d = 0; d < 4; d++) { int a, b; bool t; if (Miru(d, out a, out b, out t) >= Kekka.Mitukaru) return true; } return false; } }
    }
}
