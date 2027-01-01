// 戦いの決まり：角崎卿、影の群れ、和歌の技、強敵。絵も音も知らない（起きた事を ev に書きのこす）
using System;
using System.Collections.Generic;

namespace Waka
{
    public sealed class Teki
    {
        public int k, ji, st, id; public float x, y, vx, vy, kx, ky, hp, hpm, r, haya, ita, t, stT, hika, noroi, tome, dx, dy; public bool nusi, sinda; public readonly float[] cd = new float[12];
        public const int SUMI = 0, TORI = 1, FUDE = 2, GA = 3, TANZAKU = 4, CHO = 5, FUKURO = 6, NYUDO = 10, TURU = 11, KAGE = 12;
    }
    /// <summary>歌の技ひとつ。k = どの歌か（8 いじょうは、そのほか）、no = その中の種類</summary>
    public sealed class Waza { public int k, no, kazu; public float x, y, vx, vy, t, inoti, r, ita, tx, ty, an; public bool oda, sinda; public List<float> ten; }
    /// <summary>敵の弾</summary>
    public struct Dan { public float x, y, vx, vy, t, r, ita; public int k; public bool sinda; }
    /// <summary>攻めの前ぶれ。k = 0 丸、1 線。T 秒たつと当たる</summary>
    public sealed class Yokoku { public int k, ato; public float x, y, x2, y2, r, t, T, ita; public bool sinda; }
    public struct Otosi { public float x, y, vx, vy, t; public int k, ji; public bool hiku, sinda; }      // k = 0 言の葉、1 大きい言の葉、2 団子、3 鈴、4 歌袋
    public struct Deki { public string na; public float x, y, v; public int n; }
    /// <summary>強化の札。k = 0 歌、1 技法、2 本歌取り、3 休む</summary>
    public struct Fuda { public int k, no; }
    public struct Te2 { public float x, y; public bool kawasu, ryu; }

    public sealed class Ikusa
    {
        public const float MW = 1600, MH = 1120, UE = 190, SITA = 1060; public const float NAGASA = 180;
        public readonly int maku, mutu; public readonly bool owarinasi; readonly float mutuI, mutuN;
        public readonly List<Teki> teki = new List<Teki>(320); public readonly List<Waza> waza = new List<Waza>(128); public readonly List<Dan> dan = new List<Dan>(256); public readonly List<Yokoku> yo = new List<Yokoku>(); public readonly List<Otosi> oti = new List<Otosi>(420); public readonly List<Deki> ev = new List<Deki>(64);
        public float x = MW * .5f, y = 620, vx, vy, mx = 1, my = 0, hp = 100, hpm = 100, muteki, kawaT, kawaCd, ken = .4f, kenT = 9, ryu, ryuT = -1, t, itaiT = 9, umi, tukiX = 700, tukiY = 930, tukiR = 74, toki = 0, hitT = 9; public bool hidari, tukiNaka; public int kazu, ren, itaku; public float renT;
        public readonly int[] uta = new int[Uta.KAZU], giho = new int[Giho.KAZU]; public readonly bool[] honka = new bool[4]; public readonly float[] cd = new float[Uta.KAZU]; readonly int[] kai = new int[Uta.KAZU]; readonly float[] hcd = new float[4]; public float an;
        public int lv = 1, mati; public float kotoba, iru = 5; public Teki nusi; public bool nusiKita, katta, maketa; public float kattaT; int nusiKai; float waku, retu = 16, erai = 48, tomeru = 9;
        struct Ato { public float t; public int k; } readonly List<Ato> ato = new List<Ato>();
        uint sd; public float R() { sd ^= sd << 13; sd ^= sd >> 17; sd ^= sd << 5; return (sd & 0xffffff) / 16777216f; } public float R(float a, float b) { return a + (b - a) * R(); } public int Ri(int n) { return (int)(R() * n) % n; }
        public float VW = 640, VH = 360; int tid;

        public Ikusa(int maku, int mutu, uint seed, bool owarinasi = false) { this.maku = maku; this.mutu = mutu; this.owarinasi = owarinasi; sd = seed | 1; for (int i = 0; i < 8; i++) R(); mutuI = mutu == 0 ? .6f : mutu == 1 ? 1 : 1.35f; mutuN = mutu == 0 ? .8f : mutu == 1 ? 1 : 1.22f; }
        void Ev(string na, float x, float y, float v = 1, int n = 0) { if (ev.Count < 220) ev.Add(new Deki { na = na, x = x, y = y, v = v, n = n }); }
        public static float Iru(int lv) { int n = lv - 1; return M.Floor(5 + n * 3 + n * n * .9f); }

        // ---- 育ち（幕から幕へ持ちこす） ----
        public string Dasu() { var s = lv + "," + (int)kotoba; foreach (var u in uta) s += "," + u; foreach (var g in giho) s += "," + g; foreach (var h in honka) s += "," + (h ? 1 : 0); return s; }
        public bool Ireru(string s) { try { var a = (s ?? "").Split(','); if (a.Length < 21) return false; int i = 0; lv = Math.Max(1, int.Parse(a[i++])); kotoba = int.Parse(a[i++]); for (int j = 0; j < 8; j++) uta[j] = Math.Max(0, Math.Min(5, int.Parse(a[i++]))); for (int j = 0; j < 7; j++) giho[j] = Math.Max(0, Math.Min(3, int.Parse(a[i++]))); for (int j = 0; j < 4; j++) honka[j] = a[i++] == "1"; iru = Iru(lv); hpm = Hpm(); hp = hpm; return true; } catch (Exception) { return false; } }
        float Hpm() { return 100 + giho[6] * 25; }
        public int Uta_() { int n = 0; foreach (var u in uta) if (u > 0) n++; return n; } int Giho_() { int n = 0; foreach (var g in giho) if (g > 0) n++; return n; } public int Musubi() { int n = 0; foreach (var u in uta) if (u == 5) n++; return n; }
        /// <summary>強化の三枚をえらぶ</summary>
        public Fuda[] Hiku()
        {
            var o = new List<Fuda>(); for (int i = 0; i < 4; i++) if (!honka[i] && uta[Honka.ZEN[i].a] == 5 && uta[Honka.ZEN[i].b] == 5) { o.Add(new Fuda { k = 2, no = i }); break; }
            var c = new List<Fuda>(); var w = new List<float>(); int un = Uta_(), gn = Giho_(); for (int i = 0; i < 8; i++) { if (uta[i] >= 5 || uta[i] == 0 && un >= 4) continue; float m = uta[i] == 0 ? (un < 2 ? 1.5f : .75f) : 1.35f + uta[i] * .12f; for (int j = 0; j < 4; j++) { var h = Honka.ZEN[j]; if (h.a == i && uta[h.b] > 0 || h.b == i && uta[h.a] > 0) m *= 1.5f; } c.Add(new Fuda { k = 0, no = i }); w.Add(m); } for (int i = 0; i < 7; i++) { if (giho[i] >= 3 || giho[i] == 0 && gn >= 3) continue; c.Add(new Fuda { k = 1, no = i }); w.Add(lv < 4 ? .25f : .62f); }
            while (o.Count < 3 && c.Count > 0) { float s = 0; foreach (var q in w) s += q; s *= R(); int i = 0; while (i < w.Count - 1 && (s -= w[i]) > 0) i++; o.Add(c[i]); c.RemoveAt(i); w.RemoveAt(i); } if (o.Count == 0) o.Add(new Fuda { k = 3 }); return o.ToArray();
        }
        public void Toru(Fuda f) { mati = Math.Max(0, mati - 1); if (f.k == 0) { uta[f.no]++; cd[f.no] = .15f; if (uta[f.no] == 5) { Ev("musubi", x, y, 1, f.no); foreach (var e in teki) if (Mieru(e.x, e.y, 20)) Ataru(e, e.nusi ? 60 : 70, (e.x - x) * 2, (e.y - y) * 2, 9); dan.Clear(); } } else if (f.k == 1) { giho[f.no]++; if (f.no == 6) { hpm = Hpm(); hp = Math.Min(hpm, hp + 45); } } else if (f.k == 2) { honka[f.no] = true; hcd[f.no] = .2f; } else hp = Math.Min(hpm, hp + 40); muteki = Math.Max(muteki, 1); }

        // ---- 1 こま ----
        public bool Mieru(float a, float b, float m = 0) { return Math.Abs(a - CX) < VW * .5f + m && Math.Abs(b - CY) < VH * .5f + m; } public float CX { get { return M.Clamp(x, VW * .5f, MW - VW * .5f); } } public float CY { get { return M.Clamp(y - 8, Math.Min(VH * .5f, MH * .5f), Math.Max(MH - VH * .5f, MH * .5f)); } }
        /// <summary>波うちぎわの高さ</summary>
        public float Nami(float a) { return umi + M.Sin(a * .011f + t * .55f) * 7 + M.Sin(a * .027f - t * .8f) * 3; }
        public void Susumu(float dt, Te2 te)
        {
            t += dt; toki = t; umi = (maku == 1 ? 905 - 55 * M.IO((1 - M.Cos(t / 60 * 6.283f)) * .5f) : maku == 2 ? 935 : 920) + M.Sin(t * .5f) * 8; hitT += dt; itaiT += dt; kenT += dt; muteki -= dt; kawaCd -= dt; if (renT > 0 && (renT -= dt) <= 0) ren = 0;
            // 歩く・身をかわす
            float l = M.Sqrt(te.x * te.x + te.y * te.y); if (l > 1) { te.x /= l; te.y /= l; l = 1; } bool mizu = y > Nami(x) + 6; float v = 112 * (1 + giho[5] * .06f) * (mizu ? .74f : 1); if (kawaT > 0) { kawaT -= dt; vx = mx * 400; vy = my * 400; } else { vx = M.Tikaku(vx, te.x * v, 18, dt); vy = M.Tikaku(vy, te.y * v, 18, dt); if (l > .2f) { mx = te.x / l; my = te.y / l; if (Math.Abs(te.x) > .15f) hidari = te.x < 0; } if (te.kawasu && kawaCd <= 0 && ryuT < 0) { kawaT = .2f; kawaCd = 1.5f; muteki = Math.Max(muteki, .34f); Ev("kawasu", x, y); } }
            if (katta || maketa) { vx = vy = 0; } x = M.Clamp(x + vx * dt, 24, MW - 24); y = M.Clamp(y + vy * dt, UE, SITA); hp = Math.Min(hpm, hp + giho[6] * .35f * dt);
            // 月だまり：月の映る所。中に立つと、龍の気がたまる
            float ta = t * .045f + maku * 2.1f; tukiX = MW * .5f + M.Sin(ta * 1.7f) * 520; tukiY = Math.Min(SITA - 46, umi + 52 + M.Sin(ta * 2.9f) * 14); tukiNaka = Dis(x, y, tukiX, tukiY * 1f) < tukiR + 6; if (tukiNaka && ryuT < 0) { ryu = Math.Min(100, ryu + 11 * dt); hp = Math.Min(hpm, hp + 1.2f * dt); }
            if (te.ryu && ryu >= 100 && ryuT < 0 && !katta && !maketa) { ryu = 0; ryuT = 0; muteki = 2f; dan.Clear(); Ev("ryu", x, y); } if (ryuT >= 0) { float a0 = ryuT; ryuT += dt; for (int i = 0; i < 5; i++) { float q = .35f + i * .18f; if (a0 < q && ryuT >= q) { foreach (var e in teki) if (Mieru(e.x, e.y, 30)) Ataru(e, (e.nusi ? 34 : 42) * Tikara, (e.x - x) * 1.4f, (e.y - y) * 1.4f, 10); Ev("ryuhit", x, y, 1, i); } } if (ryuT > 1.5f) ryuT = -1; }
            if (!katta && !maketa) { Wakasu(dt); Ken(dt); Utau(dt); } WazaU(dt); TekiU(dt); DanU(dt); OtiU(dt);
            if (katta) kattaT += dt; while (kotoba >= iru && !katta) { kotoba -= iru; lv++; iru = Iru(lv); mati++; Ev("lv", x, y); }
        }
        static float Dis(float a, float b, float c, float d) { a -= c; b -= d; return M.Sqrt(a * a + b * b); }

        // ---- 敵がわく ----
        static readonly float[] HP = { 9, 7, 40, 15, 22, 26, 130 }, HA = { 34, 62, 27, 50, 38, 24, 40 }, RR = { 9, 8, 14, 9, 10, 11, 15 }, IT = { 7, 6, 13, 7, 9, 8, 12 };
        float Tuyo { get { return owarinasi ? 1 + t / 110 + t * t / 90000 : maku == 0 ? 1 + t / 320 : maku == 1 ? 1.9f + t / 140 : 3.4f + t / 100; } }
        public Teki Dasu(int k, float a, float b) { var e = new Teki { id = tid++, k = k, x = a, y = b, hp = HP[k] * Tuyo, r = RR[k], haya = HA[k] * R(.9f, 1.12f) * (1 + (owarinasi ? Math.Min(.5f, t / 900) : maku * .09f)), ita = IT[k] * mutuI * (1 + maku * .14f + (owarinasi ? t / 500 : 0)), ji = Ri(48), t = R(0, 3) }; e.hpm = e.hp; teki.Add(e); return e; }
        void Soto(out float a, out float b) { for (int i = 0; ; i++) { float h = VW * .5f + 26, v = VH * .5f + 26, q = R() * (h + v) * 2; int s = Ri(2) * 2 - 1; if (q < h * 2) { a = CX - h + q; b = CY + v * s; } else { a = CX + h * s; b = CY - v + (q - h * 2); } if (a > 4 && a < MW - 4 && b > UE - 30 && b < MH - 10 || i > 24) { a = M.Clamp(a, 4, MW - 4); b = M.Clamp(b, UE - 30, MH - 10); return; } } }
        int Erabu() { float q = R(), T = owarinasi ? t * 1.2f : t + maku * 200; if (T > 480 && q < .10f) return 5; if (T > 300 && q < .22f) return 2; if (T > 210 && q < .36f) return 3; if (T > 100 && T < 200 && q < .1f) return 2; if (T > 120 && q > .93f) return 5; if (T > 45 && q > .66f) return 1; return 0; }
        void Wakasu(float dt)
        {
            bool sen = owarinasi || t < NAGASA; int yake = teki.Count; float me = (owarinasi ? Math.Min(190, 22 + t * .42f) : maku == 0 ? 14 + t * .40f : maku == 1 ? 46 + t * .46f : 66 + t * .55f) * mutuN; if (nusi != null) me = Math.Min(me * .30f, 34); waku -= dt; if ((sen || nusi != null) && waku <= 0 && yake < me) { int n = Math.Min(6, 1 + (int)((me - yake) / 12)); for (int i = 0; i < n; i++) { float a, b; Soto(out a, out b); Dasu(Erabu(), a, b); } waku = .26f; }
            // 五・七・五の列：短冊の影が、句の形で歩いてくる
            if (sen && (retu -= dt) <= 0) { retu = R(20, 27) - maku * 2; bool yoko = R() < .62f; int s = Ri(2) * 2 - 1, kzu = 0; int[] gyo = { 5, 7, 5 }; for (int g = 0; g < 3; g++) for (int i = 0; i < gyo[g]; i++) { float o = (i - (gyo[g] - 1) * .5f) * 24, d = g * 26, a = yoko ? CX + (VW * .5f + 30 + d) * s : CX + o * 1.3f, b = yoko ? M.Clamp(CY, UE + 90, MH - 120) + o : CY + (VH * .5f + 30 + d) * s; if (!yoko && (b < UE - 60 || b > MH)) b = CY - (VH * .5f + 30 + d) * s; var e = Dasu(4, M.Clamp(a, -60, MW + 60), M.Clamp(b, UE - 90, MH + 60)); e.dx = yoko ? -s : 0; e.dy = yoko ? 0 : Math.Sign(CY - b); e.stT = 0; e.ji = kzu++; } Ev("retu", x, y); }
            if (sen && (erai -= dt) <= 0) { erai = 50; float a, b; Soto(out a, out b); var e = Dasu(6, a, b); e.hp = e.hpm = 105 * Tuyo; Ev("fukuro", a, b); }
            if (!nusiKita && !owarinasi && t >= NAGASA) Nusi(maku); if (owarinasi && nusi == null && t > 150 * (nusiKai + 1)) { Nusi(nusiKai % 3); nusiKai++; }
        }
        static readonly float[] NHP = { 1500, 5200, 11500 };
        void Nusi(int n) { nusiKita = true; float a = M.Clamp(CX, 200, MW - 200), b = M.Clamp(CY - VH * .26f, UE + 30, SITA - 100); nusi = new Teki { id = tid++, k = 10 + n, nusi = true, x = a, y = b, r = n == 0 ? 34 : n == 1 ? 28 : 14, haya = n == 0 ? 30 : n == 1 ? 74 : 70, ita = (n == 0 ? 15 : n == 1 ? 15 : 17) * mutuI * (owarinasi ? 1 + t / 600 : 1), st = -1 }; nusi.hp = nusi.hpm = (owarinasi ? 1500 * Tuyo * 1.5f : NHP[n]) * (mutu == 0 ? .75f : mutu == 1 ? 1 : 1.25f); teki.Add(nusi); foreach (var e in teki) if (!e.nusi && Dis(e.x, e.y, a, b) < 120) { e.kx += (e.x - a) * 4; e.ky += (e.y - b) * 4; } Ev("nusi", a, b, 1, n); }

        // ---- 当てる ----
        public float Tikara { get { return (1 + giho[4] * .15f) * (1 + (lv - 1) * .012f); } } float Hiro { get { return 1 + giho[3] * .13f; } } float Haya { get { return 1 - giho[0] * .1f; } }
        public void Ataru(Teki e, float d, float kx, float ky, int w)
        {
            if (e.sinda || e.hp <= 0) return; if (e.nusi && e.st == -1) return; bool tuyo = giho[2] > 0 && R() < giho[2] * .12f; if (tuyo) d *= 2; d = Math.Max(1, M.Floor(d * R(.92f, 1.08f) + .5f)); e.hp -= d; e.hika = .09f; if (!e.nusi) { float m = e.k == 2 || e.k == 6 ? .35f : 1; e.kx += kx * m; e.ky += ky * m; } Ev("hit", e.x + R(-5, 5), e.y - e.r, d, tuyo ? 1 : 0); if (e.hp > 0) return;
            if (e.nusi) { Kati(e); return; } e.sinda = true; kazu++; ren++; renT = 1.6f; if (ryuT < 0) ryu = Math.Min(100, ryu + .55f); Ev("taosu", e.x, e.y, e.k, e.ji);
            if (e.k == 6) { oti.Add(new Otosi { x = e.x, y = e.y, k = 4, vy = -50 }); return; } float q = R(); int ok = q < .008f ? 2 : q < .0105f ? 3 : e.k == 2 || e.k == 5 ? 1 : e.k == 1 && R() < .35f ? -1 : 0; if (ok < 0) return; Otosu(ok, e.x, e.y, e.ji);
        }
        void Otosu(int k, float a, float b, int ji) { if (k == 0 && oti.Count > 260) { for (int i = 0; i < oti.Count; i++) if (oti[i].k == 0) { var z = oti[i]; z.k = 1; oti[i] = z; return; } } oti.Add(new Otosi { x = a, y = b, k = k, ji = ji, vx = R(-26, 26), vy = R(-26, 26) }); }
        void Kati(Teki e) { e.sinda = true; nusi = null; dan.Clear(); yo.Clear(); Ev("nusitaosu", e.x, e.y, 1, e.k - 10); if (!owarinasi) { katta = true; muteki = 99; foreach (var q in teki) if (!q.sinda) { q.sinda = true; Ev("kieru", q.x, q.y, q.k, q.ji); } } else { oti.Add(new Otosi { x = e.x, y = e.y, k = 4 }); oti.Add(new Otosi { x = e.x + 20, y = e.y, k = 2 }); } }
        public void Itai(float d, float a, float b) { if (muteki > 0 || katta || maketa) return; hp -= d; itaku++; muteki = .55f; itaiT = 0; Ev("itai", x, y, d); if (hp <= 0) { hp = 0; maketa = true; Ev("make", x, y); } }
        Teki Tikai(float a, float b, float m, List<Teki> noku = null) { Teki o = null; float bd = m * m; foreach (var e in teki) { if (e.sinda || e.nusi && e.st == -1) continue; float dx = e.x - a, dy = e.y - b, d = dx * dx + dy * dy; if (d < bd && (noku == null || !noku.Contains(e))) { bd = d; o = e; } } return o; }
        Teki Mure(float m) { Teki o = null; int bn = -1; for (int i = 0; i < 7 && teki.Count > 0; i++) { var e = teki[Ri(teki.Count)]; if (e.sinda || Dis(e.x, e.y, x, y) > m || !Mieru(e.x, e.y)) continue; int n = e.nusi ? 9 : 0; foreach (var q in teki) if (Math.Abs(q.x - e.x) < 45 && Math.Abs(q.y - e.y) < 45) n++; if (n > bn) { bn = n; o = e; } } return o ?? Tikai(x, y, m); }

        // ---- 太刀と歌 ----
        void Ken(float dt)
        {
            if ((ken -= dt) > 0) return; var e = Tikai(x, y, 74); if (e == null) { ken = .08f; return; } ken = .95f * Haya; kenT = 0; float a = M.Atan2(e.y - y, e.x - x); hidari = e.x < x; var w = new Waza { k = 8, x = x, y = y - 8, an = a, inoti = .2f, r = 58 * (1 + giho[3] * .06f) }; waza.Add(w); Ev("ken", x, y); foreach (var q in teki) { float d = Dis(q.x, q.y, x, y); if (d > w.r + q.r) continue; float z = M.Atan2(q.y - y, q.x - x) - a; z = Math.Abs(M.Atan2(M.Sin(z), M.Cos(z))); if (z < 1.25f || d < 18) Ataru(q, (9 + lv * .8f) * Tikara, M.Cos(a) * 110, M.Sin(a) * 110, 8); }
        }
        void Utau(float dt)
        {
            for (int i = 0; i < ato.Count; i++) { var q = ato[i]; q.t -= dt; ato[i] = q; if (q.t <= 0) { ato.RemoveAt(i--); Hanatu(q.k); } }
            an += dt * (2.3f + uta[0] * .16f) / Haya; if (uta[0] > 0) Hanawa(); float[] MA = { 5.2f, 2.5f, 1.75f, 3.1f, 2.7f, 1.35f, 4.4f, 1.55f };
            for (int i = 0; i < 8; i++) { if (uta[i] == 0 || i == 0 && uta[0] < 5) continue; if ((cd[i] -= dt) > 0) continue; if (teki.Count == 0) { cd[i] = .2f; continue; } cd[i] = MA[i] * Haya; Hanatu(i); kai[i]++; int m = 5 - giho[1]; if (giho[1] > 0 && kai[i] % m == 0) { ato.Add(new Ato { t = .28f, k = i }); Ev("kake", x, y); } }
            if (uta[6] == 5 && (tomeru -= dt) <= 0) { tomeru = 11 * Haya; foreach (var e in teki) if (Mieru(e.x, e.y)) e.tome = Math.Max(e.tome, e.nusi ? .25f : 1.3f); Ev("todome", x, y); }
            for (int i = 0; i < 4; i++) if (honka[i] && (hcd[i] -= dt) <= 0) { hcd[i] = (i == 0 ? 5.5f : 6.5f) * Haya; Okugi(i); }
        }
        public int HanaN { get { return uta[0] == 0 ? 0 : 3 + uta[0] + (uta[0] >= 4 ? 1 : 0); } } public float HanaR { get { return (40 + uta[0] * 4 + (uta[0] >= 3 ? 8 : 0)) * Hiro; } }
        void Hanawa() { int n = HanaN; float r = HanaR, d = (8 + uta[0] * 2.6f) * Tikara; foreach (var e in teki) { if (e.cd[0] > t) continue; float dx = e.x - x, dy = e.y - y, l = M.Sqrt(dx * dx + dy * dy); if (Math.Abs(l - r) > 11 + e.r) continue; for (int i = 0; i < n; i++) { float a = an + i * 6.2832f / n; if (Dis(e.x, e.y, x + M.Cos(a) * r, y + M.Sin(a) * r) < 9 + e.r) { e.cd[0] = t + .42f; Ataru(e, d, dx / l * 70, dy / l * 70, 0); break; } } } }
        Waza W(int k, int no, float a, float b, float vx, float vy, float inoti, float r, float ita) { var w = new Waza { k = k, no = no, x = a, y = b, vx = vx, vy = vy, inoti = inoti, r = r, ita = ita * Tikara }; if (waza.Count < 200) waza.Add(w); return w; }
        void Kawa(float a, int L, float m = 1) { W(1, 0, x, y, M.Cos(a) * 250, M.Sin(a) * 250, (L >= 2 ? .95f : .68f) * M.Sqrt(Hiro), (17 + (L >= 3 ? 7 : 0)) * Hiro, (9 + L * 3.6f) * m).an = a; }
        void Hanatu(int i)
        {
            int L = uta[i]; if (L == 0) return; Ev("uta", x, y, 1, i); switch (i)
            {
                case 0: for (int j = 0; j < 18; j++) { float a = j * 6.2832f / 18 + an; W(0, 1, x + M.Cos(a) * HanaR, y + M.Sin(a) * HanaR, M.Cos(a) * 210, M.Sin(a) * 210, .8f, 9, 20).an = a; } break;
                case 1: { var e = Tikai(x, y, 230); float a = e == null ? M.Atan2(my, mx) : M.Atan2(e.y - y, e.x - x); Kawa(a, L); if (L >= 4) Kawa(a + M.PI, L); if (L >= 5) { Kawa(a + M.PI * .5f, L); Kawa(a - M.PI * .5f, L); } break; }
                case 2: { int n = L >= 5 ? 4 : L >= 4 ? 3 : L >= 2 ? 2 : 1; var no = new List<Teki>(); for (int j = 0; j < n; j++) { var e = Tikai(x, y, 260, no); if (e != null) no.Add(e); float a = e == null ? R() * 6.28f : M.Atan2(e.y - y, e.x - x); if (e == null && no.Count > 0) a = M.Atan2(no[0].y - y, no[0].x - x) + j * .5f; W(2, L >= 5 ? 1 : 0, x, y - 6, M.Cos(a) * 330, M.Sin(a) * 330, 1.6f, (L >= 5 ? 21 : L >= 3 ? 15 : 12) * Hiro, 8 + L * 3.4f); } break; }
                case 3: { int n = L >= 5 ? 3 : L >= 4 ? 2 : 1; for (int j = 0; j < n; j++) { var e = Mure(230); float a = e == null ? x + R(-90, 90) : e.x, b = e == null ? y + R(-60, 60) : e.y; if (j > 0) { a += R(-60, 60); b += R(-40, 40); } W(3, L >= 5 ? 1 : 0, a, b, 0, 0, L >= 3 ? 2.6f : 1.9f, (40 + (L >= 2 ? 12 : 0) + L * 2) * Hiro, 3.4f + L * 1.7f); } break; }
                case 4: W(4, 0, x, y, 0, 0, .55f, (78 + (L >= 2 ? 24 : 0) + L * 3) * Hiro, 9 + L * 4); if (L >= 4) W(4, 0, x, y, 0, 0, .55f, (70 + L * 6) * Hiro, 8 + L * 3).t = -.32f; if (L >= 5) for (int j = 0; j < 3; j++) { int s = hidari ? -1 : 1; W(4, 1, x - s * (VW * .5f + 20 + j * 46), M.Clamp(y + (j - 1) * 52, UE, SITA), s * 380, 0, (VW + 200) / 380, 20, 44).t = 0; } break;
                case 5: { int n = L >= 4 ? 3 : L >= 2 ? 2 : 1; var no = new List<Teki>(); for (int j = 0; j < n; j++) { var e = Tikai(x, y, 280, no); if (e != null) no.Add(e); else if (no.Count > 0) e = no[0]; float a = e == null ? R() * 6.28f : M.Atan2(e.y - y, e.x - x) + (no.Count <= j ? (j - 1) * .35f : 0); var w = W(5, 0, x, y - 6, M.Cos(a) * 340, M.Sin(a) * 340, .9f, 8, 8 + L * 3); w.an = a; w.kazu = L >= 5 ? 1 : 0; } break; }
                case 6: { int n = L >= 4 ? 2 : 1; for (int j = 0; j < n; j++) { var e = Mure(200); float a = e == null ? R() * 6.28f : M.Atan2(e.y - y, e.x - x) + j * 2.2f; W(6, 0, x + M.Cos(a) * 20, y + M.Sin(a) * 20, M.Cos(a) * 78, M.Sin(a) * 78, L >= 3 ? 3.4f : 2.5f, (26 + (L >= 2 ? 8 : 0) + L * 2) * Hiro, 3.6f + L * 1.7f); } break; }
                case 7: Ito(x, y - 8, L); if (L >= 4) Ito(x, y - 8, L); break;
            }
        }
        readonly List<Teki> itoN = new List<Teki>(); float itoT = -1;
        void Ito(float a, float b, int L) { if (itoT != t) itoN.Clear(); itoT = t; float m = 1 + (1 - hp / hpm) * 1.1f, kyo = 150 * Hiro; int n = L >= 5 ? 9 : L >= 2 ? 6 : 4; var w = new Waza { k = 7, x = a, y = b, inoti = .32f, ten = new List<float> { a, b } }; for (int i = 0; i < n; i++) { var e = Tikai(a, b, kyo, itoN); if (e == null) break; itoN.Add(e); kyo = 92 * Hiro; a = e.x; b = e.y; w.ten.Add(a); w.ten.Add(b - 4); Ataru(e, (11 + L * 4.6f) * Tikara * m, 0, 0, 7); if (L >= 5 && !e.nusi) e.tome = Math.Max(e.tome, .7f); } if (w.ten.Count > 2) waza.Add(w); }
        void Okugi(int i)
        {
            Ev("okugi", x, y, 1, i); if (i == 0) { W(4, 0, x, y, 0, 0, .55f, 130 * Hiro, 30); for (int j = 0; j < 8; j++) Kawa(j * M.PI / 4, 5, 1.15f); }
            else if (i == 1) { int s = Ri(2) * 2 - 1; for (int j = 0; j < 9; j++) W(9, 1, CX - s * (VW * .5f + 30 + (j % 3) * 46), CY - VH * .5f + (j + .5f) * VH / 9, s * 430, R(-20, 20), (VW + 190) / 430, VH / 18 + 6, 46); }
            else if (i == 2) { var no = new List<Teki>(); for (int j = 0; j < 9; j++) { var e = j < 2 ? Tikai(x, y, 300, no) : Mure(330); if (e == null) break; no.Add(e); W(9, 2, e.x, e.y, 0, 0, .9f, 34 * Hiro, 62).t = -j * .09f; } }
            else for (int s = -1; s <= 1; s += 2) for (int j = 0; j < 5; j++) { var w = W(9, 3, x + s * (VW * .5f + 20), y + (j - 2) * 30, -s * 330, 0, (VW * .5f + 20) / 330, 19, 40); w.tx = x; w.ty = y; w.kazu = j == 2 && s > 0 ? 1 : 0; }
        }

        void WazaU(float dt)
        {
            for (int i = 0; i < waza.Count; i++)
            {
                var w = waza[i]; float t0 = w.t; w.t += dt; if (w.t < 0) continue; if (w.k == 8 || w.k == 7) { if (w.t > w.inoti) w.sinda = true; continue; }
                if (w.k == 2) { float k = w.t; if (!w.oda) { w.vx -= w.vx * 2.6f * dt; w.vy -= w.vy * 2.6f * dt; if (k > .62f) w.oda = true; } else { float dx = x - w.x, dy = y - 6 - w.y, l = M.Sqrt(dx * dx + dy * dy) + .01f, v = Math.Min(430, 120 + (k - .62f) * 760); w.vx = dx / l * v; w.vy = dy / l * v; if (l < 14 || k > 3) w.sinda = true; } }
                else if (w.k == 5 && w.no == 1) { float q = M.C1(w.t / w.inoti); float s = M.Sin(q * M.PI) * 42 * w.kazu; w.x = w.tx + M.Cos(w.an) * 120 * q - M.Sin(w.an) * s; w.y = w.ty + M.Sin(w.an) * 120 * q + M.Cos(w.an) * s; }
                else if (w.k == 6) { var e = Mure(260); if (e != null && ((int)(w.t * 3) != (int)(t0 * 3))) { float a = M.Atan2(e.y - w.y, e.x - w.x); w.vx = M.Lerp(w.vx, M.Cos(a) * 85, .4f); w.vy = M.Lerp(w.vy, M.Sin(a) * 85, .4f); } }
                if (!(w.k == 5 && w.no == 1)) { w.x += w.vx * dt; w.y += w.vy * dt; }
                if (w.k != 2 && w.t > w.inoti) { w.sinda = true; if (w.k == 5 && w.no == 1 && w.kazu == 1) { Hajikeru(w); } else if (w.k == 9 && w.no == 3 && w.kazu == 1) { foreach (var e in teki) { float d = Dis(e.x, e.y, w.tx, w.ty); if (d < 110 + e.r) Ataru(e, 70 * Tikara, (e.x - w.tx) * 2, (e.y - w.ty) * 2, 9); } Ev("ouse", w.tx, w.ty); } continue; }
                // 当たり
                if (w.k == 4 && w.no == 0) { float r = w.r * M.Out(w.t / w.inoti), r0 = w.r * M.Out(Math.Max(0, t0) / w.inoti); foreach (var e in teki) { float d = Dis(e.x, e.y, w.x, w.y); if (d < r + e.r && d >= r0 - e.r - 2 && e.cd[4] <= t) { e.cd[4] = t + .25f; d += .01f; Ataru(e, w.ita, (e.x - w.x) / d * 170, (e.y - w.y) / d * 170, 4); } } continue; }
                if (w.k == 5 && w.no == 2) { if (t0 <= 0) foreach (var e in teki) { float d = Dis(e.x, e.y, w.x, w.y); if (d < w.r + e.r) { d += .01f; Ataru(e, w.ita, (e.x - w.x) / d * 90, (e.y - w.y) / d * 90, 5); } } continue; }
                if (w.k == 9 && w.no == 2) { if (t0 < .3f && w.t >= .3f) { foreach (var e in teki) if (Dis(e.x, e.y, w.x, w.y) < w.r + e.r) { Ataru(e, w.ita, 0, 0, 9); e.noroi = 1.5f; } Ev("tukiotiru", w.x, w.y); } continue; }
                int c = w.k == 9 ? 9 : w.k; float ma = w.k == 3 ? .38f : w.k == 6 ? .3f : w.k == 2 ? .32f : w.k == 4 ? .6f : .5f; foreach (var e in teki)
                {
                    float dx = e.x - w.x, dy = e.y - w.y, rr = w.r + e.r; if (dx > rr || dx < -rr || dy > rr || dy < -rr || dx * dx + dy * dy > rr * rr) continue; if (w.k == 3) { e.noroi = Math.Max(e.noroi, .5f); if (w.no == 1 && !e.nusi && e.cd[3] <= t && R() < .5f) e.tome = Math.Max(e.tome, .55f); } if (w.k == 6 && !e.nusi) { float l = M.Sqrt(dx * dx + dy * dy) + 1; e.kx += (-dx / l * 260 - dy / l * 190) * dt * 6; e.ky += (-dy / l * 260 + dx / l * 190) * dt * 6; }
                    if (e.cd[c] > t) continue; e.cd[c] = t + ma; if (w.k == 5) { Ataru(e, w.ita, w.vx * .2f, w.vy * .2f, 5); if (w.no == 0) { w.sinda = true; Wareru(w.x, w.y, w.an, w.ita / Tikara, w.kazu); break; } } else if (w.k == 1) Ataru(e, w.ita, w.vx * .9f, w.vy * .9f, 1); else if (w.k == 9) Ataru(e, w.ita, w.vx * .6f, w.vy * .3f, 9); else Ataru(e, w.ita, w.k == 2 ? w.vx * .15f : w.k == 4 || w.k == 0 ? w.vx * .5f : 0, w.k == 2 ? w.vy * .15f : w.k == 0 ? w.vy * .5f : 0, w.k);
                }
            }
            waza.RemoveAll(w => w.sinda);
        }
        void Wareru(float a, float b, float an, float ita, int mata) { for (int s = -1; s <= 1; s += 2) { var w = W(5, 1, a, b, 0, 0, .42f, 8, ita * .7f); w.an = an; w.tx = a; w.ty = b; w.kazu = s; w.no = 1; w.oda = mata > 0; } Ev("wareru", a, b); }
        void Hajikeru(Waza w) { float r = (30 + (uta[5] >= 3 ? 14 : 0)) * Hiro; W(5, 2, w.x, w.y, 0, 0, .34f, r, 13 + uta[5] * 5); Ev("deau", w.x, w.y); if (w.oda) for (int j = 0; j < 3; j++) Wareru(w.x, w.y, w.an + (j - 1) * 2.1f, 14, 0); }

        // ---- 敵の動き ----
        readonly int[] masu = new int[52 * 38]; readonly int[] tugi = new int[1024];
        void TekiU(float dt)
        {
            for (int i = 0; i < masu.Length; i++) masu[i] = -1; int N = Math.Min(teki.Count, 1000); for (int i = 0; i < N; i++) { var e = teki[i]; int c = Masu(e.x, e.y); tugi[i] = masu[c]; masu[c] = i; }
            for (int i = 0; i < N; i++)
            {
                var e = teki[i]; if (e.sinda) continue; e.hika -= dt; e.noroi -= dt; float k = M.Exp(-7 * dt); e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= k; e.ky *= k; if (e.tome > 0) { e.tome -= dt; continue; } e.t += dt; e.stT += dt; if (e.nusi) { NusiU(e, dt); continue; }
                if (e.k != 6 && (e.k != 4 || e.stT > 9) && !Mieru(e.x, e.y, 110)) { Soto(out e.x, out e.y); e.kx = e.ky = 0; }      // 遠くへ置いていかれた影は、ゆくての闇からまた来る
                float dx = x - e.x, dy = y - e.y, l = M.Sqrt(dx * dx + dy * dy) + .01f, v = e.haya * (e.noroi > 0 ? .45f : 1) * (e.y > Nami(e.x) ? .85f : 1), ux = dx / l, uy = dy / l;
                switch (e.k)
                {
                    case 1: { float s = M.Sin(e.t * 2.2f) * .9f; float a = ux; ux = ux - uy * s; uy = uy + a * s; break; }
                    case 2: if (e.st == 0) { if (l < 130 && e.stT > 1.6f) { e.st = 1; e.stT = 0; e.dx = ux; e.dy = uy; } } else if (e.st == 1) { v = -v * .5f; if (e.stT > .6f) { e.st = 2; e.stT = 0; e.dx = ux; e.dy = uy; } } else { ux = e.dx; uy = e.dy; v *= 7.2f * (1 - e.stT / .5f) + .4f; if (e.stT > .5f) { e.st = 0; e.stT = 0; } } break;
                    case 3: { float w = l > 110 ? 1 : l < 80 ? -.6f : 0; float a = ux; ux = ux * w - uy * .9f; uy = uy * w + a * .9f; if (e.stT > 2.6f) { e.stT = R(-.6f, 0); if (l < 220 && dan.Count < 120) { Utu(e.x, e.y, M.Atan2(dy, dx), 78, 0, e.ita * .9f); Ev("dan", e.x, e.y); } } break; }
                    case 4: if (e.stT < 7) { ux = e.dx; uy = e.dy; v *= 1.35f; } break;
                    case 5: if (l < 150) v *= .15f; if (e.st == 0 && l < 210 && e.stT > 2.3f) { e.st = 1; e.stT = 0; } else if (e.st == 1) { v = 0; if (e.stT > .7f) { e.st = 0; e.stT = 0; if (dan.Count < 120) for (int j = -1; j <= 1; j++) Utu(e.x, e.y - 6, M.Atan2(dy, dx) + j * .32f, 92, 1, e.ita); Ev("dan", e.x, e.y); } } break;
                    case 6: v *= l < 190 ? -.9f : .2f; if (e.x < 60 || e.x > MW - 60 || e.y < UE + 20 || e.y > SITA - 20) { ux = Math.Sign(e.x - MW * .5f); uy = Math.Sign(e.y - 620); } if (e.stT > 24) { e.sinda = true; Ev("nigeru", e.x, e.y); } break;
                }
                e.vx = ux * v; e.vy = uy * v; e.x += e.vx * dt; e.y += e.vy * dt;
                int mx0 = (int)M.Clamp(e.x / 32, 0, 51), my0 = (int)M.Clamp(e.y / 32, 0, 37); for (int b = Math.Max(0, my0 - 1); b <= Math.Min(37, my0 + 1); b++) for (int a = Math.Max(0, mx0 - 1); a <= Math.Min(51, mx0 + 1); a++) for (int j = masu[b * 52 + a]; j >= 0; j = tugi[j]) { if (j == i) continue; var q = teki[j]; float ex = e.x - q.x, ey = e.y - q.y, rr = (e.r + q.r) * .82f, d2 = ex * ex + ey * ey; if (d2 < rr * rr && d2 > .0001f) { float d = M.Sqrt(d2), o = (rr - d) * (q.nusi ? .5f : .22f); e.x += ex / d * o; e.y += ey / d * o; } }
                if (e.k != 4) e.x = M.Clamp(e.x, 4, MW - 4); e.y = M.Clamp(e.y, UE - 90, MH + 60); if (l < e.r + 7 && e.k != 6) Itai(e.ita, e.x, e.y); if (l > 620 && e.k != 6) { float a, b; Soto(out a, out b); e.x = a; e.y = b; if (e.k == 4) e.stT = 9; }
            }
            for (int i = 0; i < yo.Count; i++) { var q = yo[i]; q.t += dt; if (q.t < q.T) continue; q.sinda = true; if (q.k == 0) { if (Dis(x, y, q.x, q.y) < q.r + 4) Itai(q.ita, q.x, q.y); Ev(q.ato == 1 ? "don" : q.ato == 2 ? "hane" : "kiru", q.x, q.y, q.r); } else if (q.ato == 3) { float dx = q.x2 - q.x, dy = q.y2 - q.y, l2 = dx * dx + dy * dy, s = M.C1(((x - q.x) * dx + (y - q.y) * dy) / l2); if (Dis(x, y, q.x + dx * s, q.y + dy * s) < q.r + 4) Itai(q.ita, x, y); Ev("issen", q.x, q.y, M.Atan2(dy, dx), (int)M.Sqrt(l2)); } } yo.RemoveAll(q => q.sinda); teki.RemoveAll(e => e.sinda);
        }
        static int Masu(float a, float b) { return (int)M.Clamp(b / 32, 0, 37) * 52 + (int)M.Clamp(a / 32, 0, 51); }
        void Utu(float a, float b, float an, float v, int k, float ita) { dan.Add(new Dan { x = a, y = b, vx = M.Cos(an) * v, vy = M.Sin(an) * v, r = k == 2 ? 7 : 5, k = k, ita = ita }); }
        Yokoku Yo(int k, float a, float b, float r, float T, float ita, int ato, float a2 = 0, float b2 = 0) { var q = new Yokoku { k = k, x = a, y = b, r = r, T = T, ita = ita, ato = ato, x2 = a2, y2 = b2 }; yo.Add(q); return q; }

        // ---- 強敵 ----  st = -1 あらわれる、0 歩く、それより上は技
        public bool Hangeki { get { return nusi != null && nusi.hp < nusi.hpm * .5f; } }
        static readonly int[] KU5 = { 5, 7, 5, 7, 7 };
        void NusiU(Teki e, float dt)
        {
            float dx = x - e.x, dy = y - e.y, l = M.Sqrt(dx * dx + dy * dy) + .01f, a = M.Atan2(dy, dx); bool ika = e.hp < e.hpm * .5f; if (e.st == -1) { if (e.stT > 1.7f) { e.st = 0; e.stT = 0; } return; } int kk = e.k - 10; if (l < e.r + 7 && !(kk == 1 && e.st == 0) && ryuT < 0) Itai(e.ita * .8f, e.x, e.y); float ma = ika ? .8f : 1.15f;
            if (e.st == 0) { float v = e.haya * (e.noroi > 0 ? .7f : 1); if (kk == 0) { e.x += dx / l * v * dt; e.y += dy / l * v * dt; } else { float w = l > 170 ? 1 : l < 110 ? -1 : 0; float s = ((int)(e.t / 5) & 1) == 0 ? 1 : -1; e.x += (dx / l * w - dy / l * s * .8f) * v * dt; e.y += (dy / l * w + dx / l * s * .8f) * v * dt; } e.dx = dx / l; e.dy = dy / l; if (e.stT > ma) { e.st = 1 + e.ji % 3; e.ji++; e.stT = 0; e.vx = 0; Ev("kamae", e.x, e.y, 1, e.st); } }
            else if (kk == 0) Nyudo(e, a, ika); else if (kk == 1) Turu(e, a, l, ika, dt); else Kage(e, a, l, ika, dt);
            e.x = M.Clamp(e.x, 60, MW - 60); e.y = M.Clamp(e.y, UE, SITA - 10);
        }
        bool Koeta(Teki e, float q) { if (e.stT >= q && e.vx < q) { e.vx = q + .0001f; return true; } return false; }      // vx は、強敵では「どこまで済んだか」の時計に使う
        void Nyudo(Teki e, float a, bool ika)
        {
            if (e.st == 1) { int n = ika ? 3 : 1; for (int i = 0; i < n; i++) if (Koeta(e, .05f + i * .55f)) Yo(0, x + (i > 0 ? vx * .3f : 0), y + (i > 0 ? vy * .3f : 0), 54, .95f, e.ita * 1.3f, 1); if (e.stT > 1.5f + n * .5f) { e.st = 0; e.stT = 0; } }
            else if (e.st == 2) { int n = ika ? 3 : 2; for (int i = 0; i < n; i++) if (Koeta(e, .7f + i * .5f)) { int m = i % 2 == 0 ? 7 : 5; for (int j = 0; j < m; j++) Utu(e.x, e.y - 14, a + (j - (m - 1) * .5f) * .24f, 104, 1, e.ita * .8f); Ev("haku", e.x, e.y); } if (e.stT > 1.2f + n * .5f) { e.st = 0; e.stT = 0; } }
            else { if (Koeta(e, .8f)) { int n = ika ? 9 : 6; for (int j = 0; j < n; j++) { float q = j * 6.283f / n; var z = Dasu(0, e.x + M.Cos(q) * 30, e.y + M.Sin(q) * 30); z.kx = M.Cos(q) * 260; z.ky = M.Sin(q) * 260; } Ev("don", e.x, e.y, 40); } if (e.stT > 1.5f) { e.st = 0; e.stT = 0; } }
        }
        void Turu(Teki e, float a, float l, bool ika, float dt)
        {
            if (e.st == 1) { int n = ika ? 3 : 2; float T = 1.15f; int i = Math.Min(n - 1, (int)(e.stT / T)); float q = e.stT - i * T; if (Koeta(e, .01f + i * T)) { e.dx = M.Cos(a); e.dy = M.Sin(a); Yo(1, e.x, e.y, 24, .68f, 0, 0, e.x + e.dx * 360, e.y + e.dy * 360); } if (q > .68f && q < 1.08f) { e.x += e.dx * 900 * dt; e.y += e.dy * 900 * dt; if (Dis(x, y, e.x, e.y) < 30) Itai(e.ita * 1.3f, e.x, e.y); } if (e.stT > n * T + .2f) { e.st = 0; e.stT = 0; } }
            else if (e.st == 2) { int n = ika ? 12 : 8; for (int i = 0; i < n; i++) if (Koeta(e, .3f + i * .13f)) { float q = R() * 6.28f, d = i % 3 == 0 ? 0 : R(30, 120); Yo(0, M.Clamp(x + M.Cos(q) * d, 20, MW - 20), M.Clamp(y + M.Sin(q) * d, UE, SITA), 25, .85f, e.ita, 2); } if (e.stT > 1.3f + n * .13f) { e.st = 0; e.stT = 0; } }
            else { int n = ika ? 4 : 3; for (int i = 0; i < n; i++) if (Koeta(e, .5f + i * .42f)) { int m = 11; for (int j = 0; j < m; j++) Utu(e.x, e.y - 10, a + (j + (i & 1) * .5f) * 6.283f / m, 86, 2, e.ita * .8f); Ev("habataku", e.x, e.y); } if (e.stT > 1 + n * .42f) { e.st = 0; e.stT = 0; } }
        }
        void Kage(Teki e, float a, float l, bool ika, float dt)
        {
            if (e.st == 1) { int n = ika ? 4 : 3; const float T = .74f; for (int i = 0; i < n; i++) { if (Koeta(e, .01f + i * T)) { float q = a + M.PI + R(-.9f, .9f); e.x = M.Clamp(x + M.Cos(q) * 96, 60, MW - 60); e.y = M.Clamp(y + M.Sin(q) * 70, UE, SITA); Ev("kieta", e.x, e.y); float b = M.Atan2(y - e.y, x - e.x); e.dx = M.Cos(b); e.dy = M.Sin(b); Yo(1, e.x - e.dx * 20, e.y - e.dy * 20, 15, .56f, e.ita * 1.2f, 3, e.x + e.dx * 210, e.y + e.dy * 210); } } if (e.stT > n * T + .3f) { e.st = 0; e.stT = 0; } }
            else if (e.st == 2) { float ma = ika ? .40f : .5f; for (int i = 0; i < 5; i++) if (Koeta(e, .5f + i * ma)) { int m = KU5[i] * (ika ? 3 : 2); float o = i * .21f + a; for (int j = 0; j < m; j++) Utu(e.x, e.y - 12, o + j * 6.283f / m, 74 + i * 9, 3, e.ita * .75f); Ev("ku", e.x, e.y, 1, i); } if (e.stT > 1.1f + 5 * ma) { e.st = 0; e.stT = 0; } }
            else { int n = ika ? 7 : 5; for (int i = 0; i < n; i++) if (Koeta(e, .3f + i * .22f)) Yo(0, M.Clamp(x + vx * .5f + (i % 2 == 0 ? 0 : R(-90, 90)), 20, MW - 20), M.Clamp(y + vy * .5f + (i % 2 == 0 ? 0 : R(-70, 70)), UE, SITA), 36, .8f, e.ita * 1.1f, 4); if (e.stT > 1.3f + n * .22f) { e.st = 0; e.stT = 0; } }
        }

        void DanU(float dt) { for (int i = 0; i < dan.Count; i++) { var d = dan[i]; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.t > 6) d.sinda = true; if (Dis(d.x, d.y, x, y - 6) < d.r + 5 && muteki <= 0) { Itai(d.ita, d.x, d.y); d.sinda = true; } dan[i] = d; } dan.RemoveAll(d => d.sinda); }
        void OtiU(float dt)
        {
            float hiro = 44 + giho[5] * 26; bool suu = katta; for (int i = 0; i < oti.Count; i++)
            {
                var o = oti[i]; o.t += dt; float dx = x - o.x, dy = y - 6 - o.y, l = M.Sqrt(dx * dx + dy * dy) + .01f; if (!o.hiku && (l < (o.k == 4 ? 26 : hiro) && o.t > .25f || suu && o.k < 2)) { o.hiku = true; o.t = 0; } if (o.hiku) { float v = -60 + o.t * 900; if (v > 520) v = 520; o.x += dx / l * v * dt; o.y += dy / l * v * dt; if (l < 13) { o.sinda = true; if (o.k < 2) { kotoba += o.k == 0 ? 1 : 4; Ev("hirou", x, y, o.k, o.ji); } else if (o.k == 2) { hp = Math.Min(hpm, hp + 30); Ev("dango", x, y); } else if (o.k == 3) { for (int j = 0; j < oti.Count; j++) if (oti[j].k < 2) { var z = oti[j]; z.hiku = true; z.t = 0; oti[j] = z; } Ev("suzu", x, y); } else { mati++; lv++; iru = Iru(lv); hp = Math.Min(hpm, hp + 15); ryu = Math.Min(100, ryu + 25); Ev("fukuro2", x, y); } } } else { float k = M.Exp(-4 * dt); o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= k; o.vy *= k; o.x = M.Clamp(o.x, 14, MW - 14); o.y = M.Clamp(o.y, UE, SITA); } oti[i] = o;
            }
            oti.RemoveAll(o => o.sinda);
        }
    }
}
