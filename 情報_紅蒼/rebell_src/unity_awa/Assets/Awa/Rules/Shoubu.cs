// 一面の勝負。玉の順、ほどけた糸、赤い目、潮、泥玉、封じ具、巻き取り機、点
using System;
using System.Collections.Generic;

namespace Awa
{
    public enum Kati { Tuzuku, Kati, Tarinai, Ippai, Makare }

    /// <summary>一発の結果。見た目は、これを見て順に動かす</summary>
    public sealed class Uti
    {
        public Masu at; public int iro; public readonly List<Masu> hodoke = new List<Masu>(), oti = new List<Masu>(), sina = new List<Masu>(), some = new List<Masu>(), sioOti = new List<Masu>(); public readonly List<int> hodokeIro = new List<int>(), otiIro = new List<int>(), sinaIro = new List<int>(), someIro = new List<int>(), sioOtiIro = new List<int>();
        public int ten, sioTen; public bool meNemuru, erabu, kawari; public readonly bool[] hiraku = new bool[2], tojiru = new bool[2]; public int sioMuki, sinaSio; public Kati kati;      // sinaSio = 潮で外れた品物の、はじめの番号、 erabu = 黒糖を渡す相手を選ぶ、sioMuki = 潮が動いた向き、kawari = 巻き取り機の段階が変わった
    }

    public sealed class Shoubu
    {
        public readonly Men men; public readonly Ban ban; public int ima, tugi, tugi2, nokori, ten, renzoku, kae, saidai; public readonly List<int> nuno = new List<int>(); public Kati kati; public bool suiji, tasuke, yofuke;
        // 赤い目：0 番の組は線を左右さかさまに、1 番の組は線を消す。とじている間に撃てる数、ひらいている間に撃てる数
        public const int TOJI = 3, AKI = 2; public readonly bool[] meA = new bool[2]; public readonly int[] meK = new int[2], neru = new int[2]; public bool matu;
        public bool Uso { get { return meA[0]; } } public bool Kesu { get { return meA[1]; } }
        public int sioN, sioI, doro; public bool doroTe;            // 潮（あと何発、つぎの向き）、泥つぼ（のこり、いま手にあるか）
        public int ki, maita, tama; public float osi; float makiT;   // 巻き取り機：段階（0 いない、1 迫る、2 巻き戻す、3 場面、4 最後の一発）、巻き戻された段、撃った数、押し戻しの残り
        public int kuri; public const int KI2 = 40, KI3 = 78; public const float FUTI = 250, SAGE1 = 4.8f, SAGE2 = 3.9f, MAKI = .58f, OSI1 = 1.8f, OSI2 = 3.4f;     // 段階が変わる布の段、いっぱいになる線
        uint rng; int okuri;
        public const float SX = Ban.W * .5f, SY = 294f;          // 玉を撃つ所（台の中の座標）
        public int Dan { get { return Math.Min(men.dan, nuno.Count); } }
        /// <summary>いま撃つ玉（泥を手に持っていれば、泥）</summary>
        public int Te { get { return doroTe ? Ban.KURO : ima; } }

        public Shoubu(Men m, bool tasuke = false, bool yofuke = false)
        {
            men = m; ban = m.Ban(); this.tasuke = tasuke; this.yofuke = yofuke; nokori = (yofuke ? m.yo : m.tama) + (tasuke ? 3 : 0); rng = (uint)(m.tane * 2654435761u) | 1u; meK[1] = 1; sioN = m.sioKazu; doro = m.doro; if (m.kikai) { ki = 1; ban.oy = -Ban.RH * 2; nokori = 999; }
            ima = Tugi(); tugi = Tugi(); tugi2 = Tugi();
        }
        Shoubu(Shoubu o)
        {
            men = o.men; ban = o.ban.Copy(); ima = o.ima; tugi = o.tugi; tugi2 = o.tugi2; nokori = o.nokori; ten = o.ten; renzoku = o.renzoku; kae = o.kae; saidai = o.saidai; nuno.AddRange(o.nuno); kati = o.kati; suiji = o.suiji; tasuke = o.tasuke; yofuke = o.yofuke; for (int i = 0; i < 2; i++) { meA[i] = o.meA[i]; meK[i] = o.meK[i]; neru[i] = o.neru[i]; }
            matu = o.matu; sioN = o.sioN; sioI = o.sioI; doro = o.doro; doroTe = o.doroTe; ki = o.ki; kuri = o.kuri; maita = o.maita; tama = o.tama; osi = o.osi; makiT = o.makiT; rng = o.rng; okuri = o.okuri;
        }
        public Shoubu Copy() { return new Shoubu(this); }
        uint Rnd() { rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5; return rng; }

        /// <summary>つぎの玉。はじめは決めた順、あとは、台に残っている色から</summary>
        int Tugi()
        {
            if (okuri < men.hajime.Length) return Men.Iro(men.hajime[okuri++]);
            var n = new int[6]; int s = 0; foreach (var v in ban.k) if (v >= 1 && v <= 5) n[v]++; for (int i = 1; i < 6; i++) if (n[i] > 0) { n[i] = 2 + Math.Min(n[i], 6); s += n[i]; }
            if (s == 0) return 1 + (int)(Rnd() % 3); int q = (int)(Rnd() % (uint)s); for (int i = 1; i < 6; i++) { if (q < n[i]) return i; q -= n[i]; } return 1;
        }
        bool Aru(int c) { foreach (var v in ban.k) if (v == c) return true; return false; }

        public Michi Tadoru(float a, float stop = 4000) { return ban.Tadoru(SX, SY, a, stop); }
        public bool Irekae() { if (nokori < 2 || kati != Kati.Tuzuku || matu || ki > 2) return false; if (doroTe) { doroTe = false; return true; } int t = ima; ima = tugi; tugi = t; kae++; return true; }
        /// <summary>泥つぼ：いまの玉のかわりに、泥を手に持つ（もう一度で、もどす）</summary>
        public bool Doro() { if (doro <= 0 || kati != Kati.Tuzuku || matu || doroTe && nokori <= 0) return false; doroTe = !doroTe; return true; }
        /// <summary>つぎの潮の向き（1 = 右、-1 = 左）</summary>
        public int SioMuki { get { return men.sioMuki[sioI % men.sioMuki.Length] == '>' ? 1 : -1; } }
        /// <summary>黒糖を、i 番の目に渡す。その目は、この面の間、ねむる</summary>
        public void Watasu(int i) { matu = false; neru[i] = men.neru; meA[i] = false; meK[i] = 0; }

        void Oru(int c, int n) { for (int j = 0; j < n; j++) if (nuno.Count < men.dan) nuno.Add(c); }
        int Otosu(List<Masu> to, List<int> iro, Uti u)
        {
            foreach (var p in ban.Uku()) { int v = ban[p]; if (v == Ban.SUIJI || v == Ban.SATOU) { u.sina.Add(p); u.sinaIro.Add(v); } else { to.Add(p); iro.Add(v); } ban[p] = 0; }
            int n = to.Count, t = n * n * 100; for (int i = 0; i < n; i++) { if (iro[i] == Ban.KANE) { t += 500; for (int j = 0; j < 3; j++) Oru(1 + (to[i].r * 3 + to[i].c + j) % 5, 1); } else Oru(iro[i], 2); } if (ki != 4) saidai = Math.Max(saidai, n); return Math.Min(t, 50000);
        }

        /// <summary>止まったところで、決まりをすべて進める</summary>
        public Uti Tomaru(Michi m)
        {
            bool dr = doroTe; var u = new Uti { at = m.to, iro = Te }; if (dr) { doro--; doroTe = false; } else if (ki == 0) nokori--; tama++; ban[m.to] = u.iro;
            // 泥玉は、ふれている泡を黒に染める
            if (dr) for (int i = 0; i < 6; i++) { var t = Ban.Tonari(m.to.r, m.to.c, i); int v = ban[t]; if (v >= 1 && v <= 5) { u.some.Add(t); u.someIro.Add(v); ban[t] = Ban.KURO; } }
            var s = ban.Onaji(m.to);
            if (s.Count >= 3)
            {
                foreach (var p in s) { u.hodoke.Add(p); u.hodokeIro.Add(ban[p]); }
                foreach (var p in s) for (int i = 0; i < 6; i++) { var t = Ban.Tonari(p.r, p.c, i); int v = ban[t]; if (v == Ban.SUIJI || v == Ban.SATOU) { u.sina.Add(t); u.sinaIro.Add(v); ban[t] = 0; } }
                foreach (var p in s) ban[p] = 0; renzoku++; for (int i = 0; i < s.Count; i++) { u.ten += 100 + 20 * i; Oru(u.hodokeIro[i], 1); }
                u.ten += Otosu(u.oti, u.otiIro, u); if (renzoku > 1) u.ten += 100 * (renzoku - 1); if (ki > 0) osi += s.Count * OSI1 + u.oti.Count * OSI2;
            }
            else renzoku = 0;
            // 潮：決まった数を撃つと、流れの段が横へ 1 つずれる。ささえをなくした泡は落ちる
            u.sinaSio = u.sina.Count; if (men.sio != null && nuno.Count < men.dan && --sioN <= 0) { u.sioMuki = SioMuki; foreach (int r in men.sio) ban.Nagasu(r, u.sioMuki); sioI++; sioN = men.sioKazu; u.sioTen = Otosu(u.sioOti, u.sioOtiIro, u); }
            bool sato = false; foreach (var v in u.sinaIro) { if (v == Ban.SUIJI) { suiji = true; u.ten += 1000; } else { sato = true; u.ten += 300; } } ten += u.ten + u.sioTen;
            for (int i = 0; i < men.me; i++)
            {
                if (neru[i] > 0) { if (neru[i] < 90) neru[i]--; }
                else { meK[i]++; if (!meA[i] && meK[i] >= TOJI) { meA[i] = true; meK[i] = 0; u.hiraku[i] = true; } else if (meA[i] && meK[i] >= AKI) { meA[i] = false; meK[i] = 0; u.tojiru[i] = true; } }
            }
            if (sato && men.me > 0) { u.meNemuru = true; bool a = neru[0] < 90, b = men.me > 1 && neru[1] < 90; if (a && b) { matu = true; u.erabu = true; } else { int i = men.me > 1 && !a ? 1 : 0; if (meA[i]) u.tojiru[i] = true; u.hiraku[i] = false; Watasu(i); } }
            bool nai = ban.Kazu() == 0; if (!dr) { ima = tugi; tugi = tugi2; } if (!Aru(ima) && !nai) ima = Tugi(); if (!Aru(tugi) && !nai) tugi = Tugi(); if (!dr) tugi2 = Tugi();
            if (nuno.Count >= men.dan && (ki == 0 || ki == 4)) kati = Kati.Kati; else if (ban.Soko() >= FUTI) kati = Kati.Ippai; else if (nai && ki == 0) kati = Kati.Kati; else if (nokori <= 0) { if (doro > 0) doroTe = true; else kati = Kati.Tarinai; }
            if (ki == 1 && nuno.Count >= KI2) { ki = 2; u.kawari = true; makiT = -1.5f; } else if (ki == 2 && nuno.Count >= KI3) { ki = 3; u.kawari = true; }
            if (ki == 4 && u.oti.Count > 20) { while (nuno.Count < men.dan) nuno.Add(1 + nuno.Count % 5); kati = Kati.Kati; }
            u.kati = kati; return u;
        }

        // ---- 巻き取り機（12 面）。ここだけ、時間で進む ----
        /// <summary>泡を押しさげ、布を巻き戻す。返りは、巻き戻された段の数</summary>
        public int Susumu(float dt)
        {
            if (ki < 1 || ki > 2 || kati != Kati.Tuzuku) return 0; float yowa = tasuke ? .42f : yofuke ? 1.35f : 1; int n = 0;
            float so = ban.Soko(), isogu = so < 60 ? 9 : tasuke ? 1 : so < 110 ? 3 : 1;      // 台がすいている間は、機械がいそいで くり出す（待たせない）
            if (osi > 0) { float d = Math.Min(osi, 110 * dt); osi -= d; if (so - d > 44 && ban.oy > -Ban.RH * 5) ban.oy -= d; else osi = 0; } else ban.oy += (ki == 1 ? SAGE1 : SAGE2) * yowa * isogu * dt; while (ban.oy >= 0) { ban.Kuridasu(Retu(), Retu()); kuri++; }
            if (ki == 2) { makiT += dt * MAKI * yowa; while (makiT >= 1) { makiT -= 1; if (nuno.Count > 0) { nuno.RemoveAt(nuno.Count - 1); n++; maita++; } } if (nuno.Count == 0) kati = Kati.Makare; }
            if (ban.Soko() >= FUTI) kati = Kati.Ippai; return n;
        }
        /// <summary>やりなおし：巻き戻しの所まで来ていれば、そこから始める</summary>
        public void Tugikara() { if (!men.kikai) return; ki = 2; makiT = -1.5f; while (nuno.Count < KI2) nuno.Add(1 + nuno.Count * 7 / 3 % 5); }
        /// <summary>機械がくり出す一段。同じ色が、二つ三つならぶ</summary>
        int[] Retu() { var o = new int[Ban.COL]; int c = 0, v = 0; while (c < o.Length) { int w = 1 + (int)(Rnd() % 4); if (w == v) w = 1 + w % 4; v = w; int n = 1 + (int)(Rnd() % 3); for (int i = 0; i < n && c < o.Length; i++) o[c++] = v; } if (ki == 2 && kuri % 2 == 0) o[1 + Rnd() % 9] = Ban.KANE; return o; }
        /// <summary>最後の一発：残った糸が、まん中の細い道の両がわに、ひとつなぎで下がる。まっすぐ撃てば、つけねに届いて、すべて落ちる</summary>
        public void Saigo()
        {
            ki = 4; osi = 0; ban.oy = 0; Array.Clear(ban.k, 0, ban.k.Length); for (int r = 0; r < SAIGO.Length; r++) { var s = SAIGO[r].Replace(" ", ""); for (int c = 0; c < s.Length; c++) ban.k[r, c] = Men.Iro(s[c]); } ima = 1; tugi = 1; tugi2 = 1; doroTe = false; matu = false; for (int i = 0; i < 2; i++) { neru[i] = 0; meK[i] = 0; } meA[0] = true; meA[1] = false; while (nuno.Count < men.dan - 6) nuno.Add(1 + nuno.Count * 7 / 3 % 5);
        }
        static readonly string[] SAIGO = {
            ". . . a a a a a . . .",
            " . k b u . . u b k .",
            ". m k a . . . a k m .",
            " u b C k . . k C b u",
            "b k u m . . . m u k b",
            " m a b u . . u b a m",
            ". k m k . . . k m k .",
            " . u a m . . m a u .",
            ". . b S . . . u b . ." };

        public bool Hosi(int i) { return i == 0 ? (men.kikai ? maita <= men.hosiTama : nokori >= men.hosiTama) : i == 1 ? saidai >= men.hosiOti : men.kikai ? tama <= men.hosiKae : kae <= men.hosiKae; }
        public string HosiJi(int i) { return i == 0 ? men.kikai ? "巻き戻された 段　" + maita + "（" + men.hosiTama + " まで ★）" : "のこり玉　" + nokori + "（" + men.hosiTama + " で ★）" : i == 1 ? "いちどに 落とした数　" + saidai + "（" + men.hosiOti + " で ★）" : men.kikai ? "使った玉　" + tama + "（" + men.hosiKae + " まで ★）" : "入れかえ　" + kae + "（" + men.hosiKae + " まで ★）"; }
    }
}
