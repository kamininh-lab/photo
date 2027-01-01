// 遊びの決まり。時間を進め、起きた事を Koto の列で返す。見せ方は Show/Dai.cs
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public enum N { Oku, Tuku, Kesu, Tamago, Wareru, Irekae, Sio, SioMae, Aka, AkaYabure, Satuei, SatueiOwari, Kekkai, Kati, Make, Saigo }
    /// <summary>起きた事ひとつ。c = 列、a, b = 事ごとの数、l = 中身（卵・結界・潮）</summary>
    public struct Koto { public N n; public int c, a, b, kind; public float y; public List<int> l; }
    public sealed class Oti { public int c, k, id; public float y; }

    public sealed class Shoubu
    {
        public readonly Men men; public readonly Ban ban = new Ban(); public readonly List<Oti> oti = new List<Oti>(); public readonly List<Koto> koto = new List<Koto>(); public readonly bool tasuke;
        public int[] tugiK = new int[2], tugiC = new int[2]; public int te, kumi, kame, ookii, tokudai, ten, renzoku, ids; public float iki, tomari, ma, satuei, v; public bool isogu, kati, make, saigo;
        public int aka = -1, akaMae = -1; public float akaYasumi;        // 照らされている列、つぎに照らす列
        readonly Ran r; int sitaMae, ueMae, sioNo; public const float IKI = 100, SATUEI = 4.5f, UE = Ban.TAKA + 1.2f; public int[] sioL = new int[4];

        public Shoubu(Men m, bool tasuke = false, int tane = 0)
        {
            men = m; this.tasuke = tasuke; r = new Ran(tane != 0 ? tane : m.tane); v = m.v * (tasuke ? .72f : 1); for (int j = 0; j < m.hajime; j++) for (int c = 0; c < 4; c++) { int k; do k = 1 + r.I(m.syu); while (k == ban.Ue(c)); ban.k[c].Add(k); }
            SioErabu(); Erabu(); ma = .6f; if (tasuke) iki = 50;
        }
        public int Mato { get { return men.aite == 0 ? kumi : kame; } }
        public int Nokori { get { return Math.Max(0, men.mato - Mato); } }
        /// <summary>潮が上がるまでの手数（0 = この手が終わったら上がる）</summary>
        public int SioMade { get { int s = men.sio; if (s == 0) return 99; if (tasuke) s += 2; return s - 1 - (te - 1 + s) % s; } }
        bool Aite { get { return !kati && !make; } }

        // ---- つぎに落とす物 ----
        void Erabu()
        {
            for (int i = 0; i < 2; i++) tugiK[i] = Hitotu(i); int a = r.I(4), b = (a + 1 + r.I(3)) % 4; tugiC[0] = a; tugiC[1] = b;
        }
        int Hitotu(int i)
        {
            int mae = i == 1 ? tugiK[0] : 0; if (men.aite == 1)
            {
                int s = ban.Kazu(Mono.SITA) + (mae == Mono.SITA ? 1 : 0); foreach (var o in oti) if (o.k == Mono.SITA) s++; sitaMae++; ueMae++;
                float ps = s == 0 ? .10f * sitaMae : s < 3 ? .05f + .012f * sitaMae : 0, pu = s == 0 ? .015f : ueMae < 5 ? .03f : .05f * (ueMae - 4); if (tasuke) { ps *= 1.4f; pu *= 1.4f; }
                if (mae != Mono.UE && mae != Mono.SITA) { float q = r.R(); if (q < ps) { sitaMae = 0; return Mono.SITA; } if (q < ps + pu) { ueMae = 0; return Mono.UE; } } else r.R();
            }
            if (men.kane > 0 && mae != Mono.KANE && te > 3 && r.R() < men.kane * (tasuke ? .6f : 1)) return Mono.KANE;
            // 半分は、いま上に出ている物から（手が無くなりにくい）
            for (int z = 0; z < 6; z++) { int k = r.R() < (tasuke ? .75f : .45f) ? ban.Ue(r.I(4)) : 1 + r.I(men.syu); if (Mono.Futu(k) && k != mae) return k; } return 1 + (mae + r.I(men.syu - 1)) % men.syu;
        }
        void Oku()
        {
            te++; for (int i = 0; i < 2; i++) { var o = new Oti { c = tugiC[i], k = tugiK[i], y = UE + i * .35f, id = ids++ }; oti.Add(o); } isogu = false; koto.Add(new Koto { n = N.Oku }); Erabu();
            if (men.asa) v = Math.Min(4.4f, men.v + te * .012f); if (men.sio > 0 && SioMade == 0) koto.Add(new Koto { n = N.SioMae });
            if (men.aka > 0) { int s = men.aka; if (te % s == s - 1) { do akaMae = r.I(4); while (akaMae == aka); } if (te % s == 0 && te > 1 && akaYasumi <= 0) { aka = akaMae; koto.Add(new Koto { n = N.Aka, c = aka }); } }
        }

        // ---- 手を出す ----
        /// <summary>列 g と g+1 を入れかえる。山の横まで来ている物も、いっしょに運ばれる</summary>
        public bool Irekae(int g)
        {
            if (!Aite || g < 0 || g > 2) return false; if (saigo) { if (g != 1 || oti.Count == 0) return false; } int ha = ban.H(g), hb = ban.H(g + 1); bool a = false; foreach (var o in oti) if (o.c == g && o.y < hb - .02f || o.c == g + 1 && o.y < ha - .02f) a = true;
            ban.Irekae(g); if (a) foreach (var o in oti) { if (o.c == g) o.c = g + 1; else if (o.c == g + 1) o.c = g; } koto.Add(new Koto { n = N.Irekae, c = g, a = a ? 1 : 0 }); if (saigo) { saigoOsita = true; isogu = true; } return true;
        }
        public bool saigoOsita;
        public bool Tukaeru { get { return Aite && !saigo && iki >= IKI; } }
        /// <summary>ひまり：シャッターを待つ。落ちる物が止まり、探照灯がはねかえる</summary>
        public bool Satuei() { if (!men.hima || !Tukaeru) return false; iki = 0; satuei = SATUEI; koto.Add(new Koto { n = N.Satuei }); if (aka >= 0) { koto.Add(new Koto { n = N.AkaYabure, c = aka }); aka = -1; akaYasumi = 14; } return true; }
        /// <summary>レオナ：結界で、いちばん高い山の上半分をほどく。下の殻は残る</summary>
        public bool Kekkai()
        {
            if (!men.reo || !Tukaeru) return false; int c = ban.Takai(); if (ban.H(c) < 2) return false; iki = 0; var l = ban.k[c]; int n = Math.Max(3, (l.Count + 1) / 2), nokosu = Math.Max(0, l.Count - n); var d = new List<int>(); for (int i = l.Count - 1; i >= nokosu; i--) { d.Add(l[i]); if (l[i] != Mono.SITA) l.RemoveAt(i); } ten += d.Count * 20; koto.Add(new Koto { n = N.Kekkai, c = c, a = nokosu, l = d }); return true;
        }

        // ---- 時間を進める ----
        public void Susumu(float dt)
        {
            if (!Aite) return; if (tomari > 0) { tomari -= dt; return; } if (akaYasumi > 0) akaYasumi -= dt; if (satuei > 0) { satuei -= dt; if (satuei <= 0) koto.Add(new Koto { n = N.SatueiOwari }); else if (!isogu) return; }
            if (oti.Count == 0) { ma -= dt; if (ma <= 0) { if (men.tuki && Nokori == 0) { Saigo(); return; } Oku(); } return; }
            float vv = isogu ? 17 : saigo ? .9f : v; for (int i = 0; i < oti.Count; i++)
            {
                var o = oti[i]; o.y -= vv * dt; int h = ban.H(o.c); if (saigo && !saigoOsita && o.y < 7.2f) o.y = 7.2f; if (o.y > h) continue; o.y = h; oti.RemoveAt(i--); Tuku(o); if (!Aite || tomari > 0) break;
            }
            if (oti.Count == 0 && Aite) { ma = isogu ? .12f : .28f; isogu = false; if (men.sio > 0 && SioMade == 0) Sio(); }
        }
        void Iki(float a) { iki = Math.Min(IKI, iki + a * (men.asa ? .8f : 1)); }
        void Tuku(Oti o)
        {
            int c = o.c, k = o.k; var l = ban.k[c];
            if (k == Mono.UE)
            {
                int s = ban.Sita(c); if (s < 0) { koto.Add(new Koto { n = N.Wareru, c = c, y = o.y }); renzoku = 0; return; }
                int n = l.Count - s - 1, m = Mono.Kame(n), z = Mono.Ookisa(n); var d = l.GetRange(s + 1, n); l.RemoveRange(s, n + 1); kame += m; if (z >= 2) ookii++; if (z == 3) tokudai++; renzoku++; ten += m * 100 * (1 + Math.Min(4, renzoku - 1)) + n * 30; Iki(8 + m * 6); tomari = .42f + n * .045f; koto.Add(new Koto { n = N.Tamago, c = c, a = m, b = z, y = s, l = d });
                if (saigo) { kati = true; koto.Add(new Koto { n = N.Kati }); return; } if (!men.tuki) Owari(); return;
            }
            if (Mono.Futu(k) && ban.Ue(c) == k) { l.RemoveAt(l.Count - 1); kumi++; renzoku++; ten += 10 * (1 + Math.Min(9, renzoku - 1)); Iki(7); koto.Add(new Koto { n = N.Kesu, c = c, kind = k, y = l.Count }); Owari(); return; }
            l.Add(k); renzoku = 0; koto.Add(new Koto { n = N.Tuku, c = c, kind = k, y = l.Count - 1, a = o.id }); if (l.Count > Ban.TAKA) Makeru(c);
        }
        void Owari() { if (men.mato > 0 && !men.tuki && Mato >= men.mato) { kati = true; koto.Add(new Koto { n = N.Kati }); } }
        void Makeru(int c) { make = true; koto.Add(new Koto { n = N.Make, c = c }); }
        void SioErabu() { for (int c = 0; c < 4; c++) sioL[c] = 1 + r.I(men.syu); if (men.aite == 1 && sioNo % 2 == 0) sioL[r.I(4)] = Mono.SITA; sioNo++; }
        void Sio()
        {
            var d = new List<int>(sioL); for (int c = 0; c < 4; c++) { int v0 = sioL[c]; var l = ban.k[c]; if (l.Count > 0 && l[0] == v0 && Mono.Futu(v0)) v0 = 1 + v0 % men.syu; l.Insert(0, v0); d[c] = v0; } koto.Add(new Koto { n = N.Sio, l = d }); SioErabu(); tomari = .45f; for (int c = 0; c < 4; c++) if (ban.H(c) > Ban.TAKA) { Makeru(c); return; }
        }
        /// <summary>最後の一手。皿が空になり、右のまん中に下の殻と、二人が集めた物。左のまん中に、上の殻がおりてくる</summary>
        void Saigo()
        {
            saigo = true; foreach (var l in ban.k) l.Clear(); oti.Clear(); ban.k[2].AddRange(new[] { Mono.SITA, 1, 2, 3, 4, 5 }); oti.Add(new Oti { c = 1, k = Mono.UE, y = UE + 2.4f, id = ids++ }); aka = akaMae = -1; satuei = 0; iki = 0; isogu = false; koto.Add(new Koto { n = N.Saigo }); tomari = 1.2f;
        }
        // ---- ★ ----
        public bool Hosi(int i) { return i == 0 ? kati : i == 1 ? kati && te <= men.par : kati && (men.aite == 0 ? te <= men.par * 4 / 5 : ookii >= men.ookii); }
        public string HosiNa(int i) { return i == 0 ? "面を こえる" : i == 1 ? men.par + "手 までに" : men.aite == 0 ? men.par * 4 / 5 + "手 までに" : "大きな卵を " + men.ookii + "つ"; }
    }
}
