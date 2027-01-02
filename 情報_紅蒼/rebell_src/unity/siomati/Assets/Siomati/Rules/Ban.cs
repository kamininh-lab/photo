// 遊びの決まり。8×16 の入り江に、二つつながった光の粒を落とす。同じ色が四つならぶと消える。潮が、積んだ光を横へ流す
using System;
using System.Collections.Generic;

namespace Siomati
{
    /// <summary>ますの中身。k = 1 光、2 影（サンゴにとりついて、動かない）、3 色を失った粒、4 うき（主）。iro = 0 紅、1 蒼、2 金。tomo = つながった相手。fx, fy = 見た目のずれ（ます）</summary>
    public sealed class Masu { public int k, iro, x, y, no; public Masu tomo; public bool nerai; public float fx, fy, t = 9; }
    public enum Dan { Oti, Kie, Otiru, Sio, Suu, Nusi, Manta, Ma, Kati, Make }
    public struct Koto { public string na; public float x, y; public int n, iro; }

    public sealed class Ban
    {
        public const int W = Men.W, H = Men.H; public readonly Men men; public readonly Masu[,] m = new Masu[W, H]; public readonly List<Koto> koto = new List<Koto>(); public readonly List<Masu> kie = new List<Masu>(); uint r; int noSeq;
        // 落ちてくる粒。(px, py) = もとの方、muki = 相手のいる向き（0 右、1 下、2 左、3 上）
        public int px, py, muki, ia, ib, na, nb; public bool aru; public float oti, tome; public readonly float yukkuri;
        public Dan dan = Dan.Ma; public float dt_, t; public int te, rensa, kage, kageMoto, ten, rensaMax, sioMuki = 1, hp, manta, keshita, mantaY; public bool siroi; public const int MAN = 12; int sioTe, suuTe, nusiTe;
        public static readonly int[] DX = { 1, 0, -1, 0 }, DY = { 0, 1, 0, -1 };

        public Ban(Men men, uint tane, bool yuru = false)
        {
            this.men = men; r = tane * 2654435761u + 77; if (r == 0) r = 1; yukkuri = yuru ? 1.7f : 1; int d = men.iwa.Length; for (int y = 0; y < d; y++) for (int x = 0; x < W; x++) { char c = men.iwa[y][x]; if (c == '.') continue; if (men.nusi > 0 && x >= 2 && x <= 5 && y >= d - 2) continue; Oku(2, c == 'r' ? 0 : c == 'b' ? 1 : c == 'g' ? 2 : Ri(3), x, H - d + y); kage++; }
            if (men.nusi > 0) { hp = yuru ? men.nusi * 2 / 3 : men.nusi; for (int y = H - 2; y < H; y++) for (int x = 2; x < 6; x++) Oku(4, 0, x, y); } kageMoto = kage; Tukuru(); Tugi();
        }
        public int Ri(int n) { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return (int)(r % (uint)n); }
        Masu Oku(int k, int iro, int x, int y) { return m[x, y] = new Masu { k = k, iro = iro, x = x, y = y, no = noSeq++ }; }
        void K(string na, float x = 0, float y = 0, int n = 0, int iro = 0) { koto.Add(new Koto { na = na, x = x, y = y, n = n, iro = iro }); }
        // 三つの粒の中に、かならず三色が出る（同じ色ばかり続いて、手づまりにならないように）
        readonly List<int> fukuro = new List<int>(); int Hiku() { if (fukuro.Count == 0) { for (int i = 0; i < 9; i++) fukuro.Add(i % 3); for (int i = 8; i > 0; i--) { int j = Ri(i + 1), z = fukuro[i]; fukuro[i] = fukuro[j]; fukuro[j] = z; } } int c = fukuro[fukuro.Count - 1]; fukuro.RemoveAt(fukuro.Count - 1); return c; }
        void Tukuru() { na = Hiku(); nb = Hiku(); }
        void Dn(Dan d) { dan = d; dt_ = 0; }

        // ---- 落ちてくる粒 ----
        public int SioNokori { get { return men.sio == 0 ? 0 : SioN - sioTe; } } public int SioN { get { return yukkuri > 1 ? men.sio + 2 : men.sio; } } public int SuuNokori { get { return men.suu == 0 ? 0 : SuuN - suuTe; } } int SuuN { get { return yukkuri > 1 ? men.suu + 2 : men.suu; } }
        void Tugi() { ia = na; ib = nb; Tukuru(); px = 3; py = 0; muki = 0; oti = 0; tome = 0; aru = true; if (m[3, 0] != null || m[4, 0] != null) { aru = false; Dn(Dan.Make); K("make"); return; } Dn(Dan.Oti); }
        bool Aki(int x, int y) { return x >= 0 && x < W && y < H && (y < 0 || m[x, y] == null); } public bool Hairu(int x, int y, int mk) { return Aki(x, y) && Aki(x + DX[mk], y + DY[mk]); }
        public bool Yoko(int d) { if (dan != Dan.Oti || !Hairu(px + d, py, muki)) return false; px += d; if (tome > 0) tome = Math.Max(.01f, tome - .25f); return true; }
        /// <summary>回す。かべや岩にあたる時は、一ますよけて回る</summary>
        public bool Mawasu(int d) { if (dan != Dan.Oti) return false; int n = (muki + d + 4) % 4; foreach (var (x, y) in new[] { (0, 0), (-DX[n], 0), (0, -1), (-DX[n], -1) }) if (Hairu(px + x, py + y, n) && py + y >= 0) { if (y < 0 && kabe++ > 3) return false; px += x; py += y; muki = n; if (tome > 0) tome = Math.Max(.01f, tome - .25f); return true; } return false; } int kabe;
        public int Soko() { int y = py; while (Hairu(px, y + 1, muki)) y++; return y; }
        public void Otosu() { if (dan != Dan.Oti) return; py = Soko(); Oku(); }
        void Oku()
        {
            aru = false; kabe = 0; int x2 = px + DX[muki], y2 = py + DY[muki]; Masu a = null, b = null; if (py >= 0) a = Oku(1, ia, px, py); if (y2 >= 0) b = Oku(1, ib, x2, y2); if (a != null && b != null) { a.tomo = b; b.tomo = a; } if (a != null) a.t = 0; if (b != null) b.t = 0;
            te++; sioTe++; suuTe++; nusiTe++; rensa = 0; nagareta = false; K("oku", px + .5f, py); Sirabe();
        }

        // ---- マンタの力 ----
        public bool MantaOk { get { return dan == Dan.Oti && manta >= MAN; } } public int MantaDan { get { return Math.Max(py, py + DY[muki]); } }
        public bool Manta() { if (!MantaOk) return false; manta = 0; mantaY = MantaDan; rensa = 0; Dn(Dan.Manta); K("manta", 0, mantaY); return true; }

        // ---- そろったか ----
        static bool Hikaru(Masu a) { return a != null && (a.k == 1 || a.k == 2); }
        void Sirabe()
        {
            kie.Clear(); var s = new HashSet<Masu>(); int kumi = 0;
            for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) for (int d = 0; d < 2; d++) { var a = m[x, y]; if (!Hikaru(a)) continue; int dx = 1 - d, dy = d; int bx = x - dx, by = y - dy; if (bx >= 0 && by >= 0 && Hikaru(m[bx, by]) && m[bx, by].iro == a.iro) continue; int n = 0; while (x + dx * n < W && y + dy * n < H && Hikaru(m[x + dx * n, y + dy * n]) && m[x + dx * n, y + dy * n].iro == a.iro) n++; if (n < 4) continue; kumi++; for (int i = 0; i < n; i++) s.Add(m[x + dx * i, y + dy * i]); }
            if (s.Count == 0) { Owari(); return; } rensa++; rensaMax = Math.Max(rensaMax, rensa); Kesu(s, kumi);
        }
        void Kesu(HashSet<Masu> s, int kumi)
        {
            int kg = 0, ut = 0; float sx = 0, sy = 0; int iro = 0; var tonari = new HashSet<Masu>(); foreach (var a in s) { if (a.k == 2) kg++; sx += a.x; sy += a.y; iro = a.iro; for (int d = 0; d < 4; d++) { int x = a.x + DX[d], y = a.y + DY[d]; if (x < 0 || y < 0 || x >= W || y >= H || m[x, y] == null) continue; var b = m[x, y]; if (b.k == 3) tonari.Add(b); else if (b.k == 4) ut++; } }
            int n = s.Count; foreach (var b in tonari) s.Add(b); foreach (var a in s) kie.Add(a); int e = (kg * 100 + (n - kg) * 10 + tonari.Count * 20 + ut * 50) * (rensa == 0 ? 1 : 1 << Math.Min(4, rensa - 1)) * (nagareta ? 2 : 1); ten += e; keshita += kg; int mae = manta; manta = Math.Min(MAN, manta + kg + (rensa > 1 ? rensa : 0) + (rensa == 0 ? -kg : 0)); K("kesu", sx / n, sy / n, e, iro); if (rensa > 1) K("rensa", sx / n, sy / n, rensa, nagareta ? 1 : 0); else if (nagareta && rensa == 1) K("siorensa", sx / n, sy / n, 1); if (kg > 0) K("kage", sx / n, sy / n, kg, iro); if (mae < MAN && manta >= MAN) K("mantaok"); if (ut > 0 && hp > 0) { hp = Math.Max(0, hp - ut); K("utu", 3.5f, H - 2, ut); } Dn(Dan.Kie);
        }
        bool nagareta;
        void Hazusu(Masu a) { m[a.x, a.y] = null; if (a.k == 2) kage--; if (a.tomo != null) { a.tomo.tomo = null; a.tomo = null; } }

        // ---- 落ちる ----
        /// <summary>ささえの無い光が、一ます落ちる。返り：どれか落ちたか</summary>
        bool Iti()
        {
            bool u = false; for (int y = H - 2; y >= 0; y--) for (int x = 0; x < W; x++)
                {
                    var a = m[x, y]; if (a == null || a.k == 2 || a.k == 4 || a.fy < 0) continue; var b = a.tomo; if (b == null) { if (m[x, y + 1] == null) { Ugoku(a, 0, 1); u = true; } continue; }
                    if (b.y == y) { if (m[x, y + 1] == null && m[b.x, y + 1] == null) { Ugoku(a, 0, 1); Ugoku(b, 0, 1); u = true; } } else if (b.y < y) { if (m[x, y + 1] == null) { Ugoku(a, 0, 1); Ugoku(b, 0, 1); u = true; } }
                }
            return u;
        }
        void Ugoku(Masu a, int dx, int dy) { m[a.x, a.y] = null; a.x += dx; a.y += dy; m[a.x, a.y] = a; a.fx = -dx; a.fy = -dy; }

        // ---- 潮 ----
        /// <summary>潮で動く粒をえらぶ（本番と、予告の影で、同じ物を使う）</summary>
        public List<Masu> Nagareru(int d)
        {
            var o = new List<Masu>(); var aki = new bool[W, H]; for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) aki[x, y] = m[x, y] == null; var s = new HashSet<Masu>(); bool u = true;
            while (u) { u = false; for (int i = 0; i < W; i++) { int x = d > 0 ? W - 1 - i : i; for (int y = 0; y < H; y++) { var a = m[x, y]; if (a == null || a.k == 2 || a.k == 4 || s.Contains(a)) continue; var b = a.tomo; bool ok; if (b == null) ok = A(aki, x + d, y); else if (b.x == a.x) ok = A(aki, x + d, y) && A(aki, x + d, b.y); else { var saki = (b.x - a.x) * d > 0 ? b : a; ok = A(aki, saki.x + d, y); } if (!ok) continue; s.Add(a); o.Add(a); if (b != null) { s.Add(b); o.Add(b); } aki[a.x, a.y] = true; if (b != null) aki[b.x, b.y] = true; aki[a.x + d, a.y] = false; if (b != null) aki[b.x + d, b.y] = false; u = true; } } } return o;
        }
        static bool A(bool[,] a, int x, int y) { return x >= 0 && x < W && a[x, y]; }
        void Sio() { var l = Nagareru(sioMuki); foreach (var a in l) m[a.x, a.y] = null; foreach (var a in l) { a.x += sioMuki; a.fx = -sioMuki; } foreach (var a in l) m[a.x, a.y] = a; K("sio", 0, 0, l.Count, sioMuki > 0 ? 0 : 1); sioMuki = -sioMuki; nagareta = true; rensa = 0; Dn(Dan.Sio); }

        // ---- 吸われる光 ----
        void Nerau() { var l = new List<Masu>(); foreach (var a in m) if (a != null && a.k == 1 && !a.nerai) l.Add(a); int n = men.nusi > 0 ? 2 : 1 + (men.no >= 9 ? 1 : 0); for (int i = 0; i < n && l.Count > 0; i++) { int j = Ri(l.Count); l[j].nerai = true; K("nerai", l[j].x, l[j].y); l.RemoveAt(j); } }
        bool Suu() { bool u = false; foreach (var a in m) if (a != null && a.nerai) { a.nerai = false; if (a.k != 1) continue; a.k = 3; a.t = 0; if (a.tomo != null) { a.tomo.tomo = null; a.tomo = null; } K("suu", a.x, a.y, 0, a.iro); u = true; } return u; }
        /// <summary>うきが、影をひとつ はなつ</summary>
        void Hanatu() { var l = new List<int>(); for (int y = 8; y < H; y++) for (int x = 0; x < W; x++) if (m[x, y] == null && (y == H - 1 || m[x, y + 1] != null)) l.Add(y * W + x); if (l.Count == 0) return; int q = l[Ri(l.Count)]; var a = Oku(2, Ri(3), q % W, q / W); a.t = 0; kage++; K("hanatu", a.x, a.y, 0, a.iro); }

        /// <summary>もう消える物がない。潮、吸う影、主の番を、順に見る</summary>
        void Owari()
        {
            if (men.nusi > 0 ? hp <= 0 : kage <= 0) { if (men.nusi > 0) { rensa = 1; foreach (var a in m) if (a != null && (a.k == 4 || a.k == 2)) K("hajike", a.x, a.y, a.k, a.iro); foreach (var a in new List<Masu>(Zen())) if (a.k == 4 || a.k == 2) Hazusu(a); } Dn(Dan.Kati); K("kati"); return; }
            if (men.sio > 0 && sioTe >= SioN) { sioTe = 0; Sio(); return; }
            if (men.suu > 0) { if (suuTe == SuuN - 3 && !neratta) { neratta = true; Nerau(); } if (suuTe >= SuuN) { suuTe = 0; neratta = false; if (Suu()) { Dn(Dan.Suu); return; } } }
            if (men.nusi > 0 && nusiTe >= (yukkuri > 1 ? 9 : 7)) { nusiTe = 0; Hanatu(); Dn(Dan.Nusi); return; } Dn(Dan.Ma);
        }
        bool neratta; IEnumerable<Masu> Zen() { foreach (var a in m) if (a != null) yield return a; }

        // ---- 1 こま。sita = 下を押している ----
        public const float KIE = .36f, SIO = .5f, SUU = .55f, MANTA = 1.15f; public float Kankaku { get { return men.hayasa * yukkuri * (men.no == 11 ? 1 : Math.Max(.7f, 1 - te * .004f)); } } float mT; int mN;
        public void Susumu(float dt, bool sita)
        {
            t += dt; dt_ += dt; foreach (var a in Zen()) { a.t += dt; float v = dt / (dan == Dan.Sio ? SIO * .7f : .05f); a.fx = Yoru(a.fx, v); a.fy = Yoru(a.fy, v); }
            switch (dan)
            {
                case Dan.Oti:
                    if (Hairu(px, py + 1, muki)) { tome = 0; oti += dt / (sita ? Math.Min(.035f, Kankaku) : Kankaku); while (oti >= 1 && Hairu(px, py + 1, muki)) { oti -= 1; py++; } } else { oti = 0; tome += dt * (sita ? 4 : 1); if (tome > .45f * (yukkuri > 1 ? 1.4f : 1)) Oku(); } break;
                case Dan.Kie: if (dt_ >= KIE) { foreach (var a in kie) if (m[a.x, a.y] == a) Hazusu(a); kie.Clear(); mN = 0; mT = 1; Dn(Dan.Otiru); } break;
                case Dan.Otiru: mT += dt; if (mT >= .05f) { mT = 0; foreach (var a in Zen()) a.fy = 0; if (Iti()) mN++; else { if (mN > 0) K("tuku"); Sirabe(); } } break;
                case Dan.Sio: if (dt_ >= SIO) { foreach (var a in Zen()) a.fx = 0; mN = 0; mT = 1; Dn(Dan.Otiru); } break;
                case Dan.Suu: if (dt_ >= SUU) { mN = 0; mT = 1; Dn(Dan.Otiru); } break; case Dan.Nusi: if (dt_ >= .5f) Sirabe(); break;
                case Dan.Manta: if (dt_ >= MANTA) { var s = new HashSet<Masu>(); for (int x = 0; x < W; x++) { var a = m[x, mantaY]; if (a != null && a.k != 4) s.Add(a); else if (a != null && hp > 0) hp--; } if (s.Count > 0) { Kesu(s, 1); tuzuki = true; } else Modoru(); } break;
                case Dan.Ma: if (dt_ >= .10f) { if (tuzuki) Modoru(); else Tugi(); } break;
            }
        }
        /// <summary>マンタが通ったあとは、落ちかけの粒を、そのまま続ける。積んだ光が落ちて重なる時は、上へよける</summary>
        bool tuzuki; void Modoru() { tuzuki = false; while (!Hairu(px, py, muki) && py > 0) py--; if (!Hairu(px, py, muki)) { Tugi(); return; } aru = true; oti = 0; tome = 0; Dn(Dan.Oti); }
        static float Yoru(float a, float v) { return a > 0 ? Math.Max(0, a - v) : Math.Min(0, a + v); }
        public int Hosi() { return dan != Dan.Kati ? 0 : te <= men.san ? 3 : te <= men.ni ? 2 : 1; }
    }
}
