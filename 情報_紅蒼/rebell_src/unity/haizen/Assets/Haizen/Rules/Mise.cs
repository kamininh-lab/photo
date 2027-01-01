// 食堂の一ときの決まり。客が来る → 注文 → 台所が作る → 棚に出る → 運ぶ → 食べて帰る
using System;
using System.Collections.Generic;

namespace Haizen
{
    public enum Kyo { Kuru, Iu, Matu, Taberu, Kaeru, Akirame, Seki }

    /// <summary>お客さん一人</summary>
    public sealed class Kyaku
    {
        public int ban, hito, seki, ryori = -1, kata, onaji = -1, okawari; public float x, y, t, gaman, gmax, kie, muke; public Kyo k; public List<float> miti; public bool migi, oiwai;      // kata: 0 ふつう、1 おかわり、2 あの人と同じ
        /// <summary>席にいるか</summary>
        public bool Suwaru { get { return k == Kyo.Iu || k == Kyo.Matu || k == Kyo.Taberu; } }
        public float Nokori { get { return gmax <= 0 ? 1 : gaman / gmax; } }
    }

    /// <summary>棚や手の上の一皿</summary>
    public sealed class Sara { public int ryori; public float t; public bool futa; public Kyaku moto; }

    /// <summary>働く人。who = 0 紅、1 蒼、2 ひなた</summary>
    public sealed class Ko
    {
        public int who; public float x, y, bikkuri, aruku, okiT = 9; public bool hidari, ugoku; public readonly List<Sara> te = new List<Sara>(); public List<float> miti; public int mokuK = -1, mokuH = -1; public readonly List<int[]> yotei = new List<int[]>();      // mokuK = 行き先の棚、mokuH = 行き先の席、yotei = そのあとの行き先
        public int Moteru { get { return who == 0 ? 3 : who == 1 ? 2 : 1; } } public float Hayasa { get { return who == 0 ? 178 - te.Count * 7 : who == 1 ? 132 : 104; } }
    }

    /// <summary>起きたこと。見せ方と音が、これを読む</summary>
    public struct Koto { public string na; public float x, y; public int n; public Kyaku q; public Ko ko; }

    public sealed class Mise
    {
        public readonly Men men; public Ma ma; public readonly List<Kyaku> kyaku = new List<Kyaku>(); public readonly Sara[] tana = new Sara[Ma.TANA]; public readonly List<Koto> koto = new List<Koto>(); public readonly Ko[] ko; public int ima;      // ima = いま動かしている人
        public float t, nokori, kaki; public int ten, tuzuki, tuzukiMax, todoketa, matigai, kaetta, kita; public bool owari;      // kaki = 「いただきます！」の残り秒
        readonly Saikoro r; readonly List<Kyaku> tyumon = new List<Kyaku>(); struct Hi { public Kyaku q; public int ryori; public float t; } readonly List<Hi> hi = new List<Hi>(); float kuruT, sekiT; int ban; readonly List<int> amari = new List<int>();      // amari = ほしい人が帰ってしまった皿
        public const float MIERU = 4.2f, SOBA = 138, FUTA = 2.4f; public const int WA = 7;
        readonly float yuru = 1; public Mise(Men m, Ma ma, int tane, bool yukkuri = false)
        {
            men = m; if (yukkuri) yuru = 1.45f; this.ma = ma; r = new Saikoro(tane); nokori = m.jikan; kuruT = .4f; sekiT = m.sekigae > 0 ? m.sekigae * .7f : 1e9f;
            if (m.saigo) { ko = new[] { new Ko { who = 2, x = ma.KX(2), y = ma.KY + 8 } }; return; }
            ko = m.futari ? new[] { new Ko { who = 0, x = ma.KX(2), y = ma.KY + 6 }, new Ko { who = 1, x = ma.KX(4), y = ma.KY + 6 } } : new[] { new Ko { who = 0, x = ma.KX(2), y = ma.KY + 6 } };
        }
        void K(string na, float x, float y, int n = 0, Kyaku q = null, Ko c = null) { koto.Add(new Koto { na = na, x = x, y = y, n = n, q = q, ko = c }); }

        // ---- 見えること ----
        public bool AoiSoba(float x, float y) { foreach (var c in ko) if (c.who == 1) { float a = c.x - x, b = (c.y - y) * 1.15f; if (a * a + b * b < SOBA * SOBA) return true; } return false; }
        /// <summary>注文が見えるか。0 = 見えない（…）、1 = 言ったとおりに見える、2 = 蒼がおぼえている（料理の絵で見える）</summary>
        public int Mieru(Kyaku q) { if (men.futari && AoiSoba(q.x, q.y)) return 2; return !men.kieru || q.kie > 0 ? 1 : 0; }
        public bool NakaMieru(Sara s, float x, float y) { return !s.futa || men.futari && AoiSoba(x, y); }

        // ---- 客 ----
        Kyaku Seki(int s) { foreach (var q in kyaku) if (q.seki == s && q.k != Kyo.Kaeru && q.k != Kyo.Akirame) return q; return null; } public Kyaku SekiNoHito(int s) { return Seki(s); }
        bool Iru(int h) { foreach (var q in kyaku) if (q.hito == h) return true; return false; }
        int AkiSeki() { var a = new List<int>(); int[] jun = men.seki <= 6 ? new[] { 0, 1, 2, 3, 4, 5 } : null; for (int i = 0; i < 12 && a.Count < 12; i++) { int s = jun != null ? i < 6 ? jun[i] : -1 : i; if (s >= 0 && Seki(s) == null) a.Add(s); } int iru = 0; foreach (var q in kyaku) if (q.k != Kyo.Kaeru && q.k != Kyo.Akirame) iru++; if (iru >= men.seki || a.Count == 0) return -1; return a[r.I(a.Count)]; }
        void Kuru()
        {
            int s = AkiSeki(); if (s < 0) { kuruT = .8f; return; } int h = -1, n = kita; if (men.tomo.Length > 0 && n >= 2 && (n - 2) % 3 == 0 && (n - 2) / 3 < men.tomo.Length) h = men.tomo[(n - 2) / 3]; if (h < 0 || Iru(h)) { h = -1; if (n < men.hito.Length && men.no < 3 && !Iru(men.hito[n])) h = men.hito[n]; for (int i = 0; i < 30 && h < 0; i++) { int z = men.hito[r.I(men.hito.Length)]; if (!Iru(z)) h = z; } if (h < 0) { kuruT = 1; return; } }
            var q = new Kyaku { ban = ban++, hito = h, seki = s, x = ma.DX, y = ma.DY, k = Kyo.Kuru }; kyaku.Add(q); kita++; Muke(q, s); K("kuru", q.x, q.y, h, q); float soku = men.oowarai ? 1 - .38f * (1 - nokori / men.jikan) : 1; kuruT = men.aida * (1 + (yuru - 1) * .5f) * soku * (.8f + .4f * r.F()) * (kita < 3 ? .5f : 1);
        }
        void Muke(Kyaku q, int s) { float n; float gx = ma.SX(s), gy = ma.ty[s / 2] - Ma.HU - 8; if (!ma.Aku(gx, gy)) gy = ma.ty[s / 2] - Ma.HU - 4; float sx = q.x, sy = q.y, ix = ma.tate ? ma.cx : ma.x0 + 2, iy = ma.tate ? ma.soko - 2 : ma.DY; var m = new List<float>(); if (!ma.Aku(sx, sy)) { m.Add(ix); m.Add(iy); sx = ix; sy = iy; } m.AddRange(ma.Miti(sx, sy, gx, gy, out n)); q.miti = m; }
        void Kaeri(Kyaku q, bool ok) { q.k = ok ? Kyo.Kaeru : Kyo.Akirame; q.t = 0; float n; q.y = ma.ty[q.seki / 2] - Ma.HU - 6; var m = ma.Miti(q.x, q.y, ma.tate ? ma.cx : ma.x0 + 2, ma.tate ? ma.soko - 2 : ma.DY, out n); m.Add(ma.DX + (ma.tate ? 0 : -24)); m.Add(ma.DY); q.miti = m; }
        bool Susumi(Kyaku q, float v) { if (q.miti == null || q.miti.Count < 2) return true; float a = q.miti[0] - q.x, b = q.miti[1] - q.y, d = (float)Math.Sqrt(a * a + b * b); if (Math.Abs(a) > .5f) q.migi = a > 0; if (d <= v) { q.x = q.miti[0]; q.y = q.miti[1]; q.miti.RemoveRange(0, 2); return q.miti.Count == 0; } q.x += a / d * v; q.y += b / d * v; return false; }
        void Tyumon(Kyaku q, bool mata)
        {
            q.kata = 0; q.onaji = -1; if (mata) { q.kata = 1; q.okawari++; }
            else
            {
                Kyaku m = null; if (r.F() < men.onaji) { var a = new List<Kyaku>(); foreach (var z in kyaku) if (z != q && z.Suwaru && z.ryori >= 0 && z.k != Kyo.Iu && z.kata != 2) a.Add(z); if (a.Count > 0) m = a[r.I(a.Count)]; }
                if (m != null) { q.kata = 2; q.onaji = m.hito; q.ryori = m.ryori; } else if (amari.Count > 0) q.ryori = amari[0]; else { int mae = q.ryori; for (int i = 0; i < 4; i++) { q.ryori = men.ryori[r.I(men.ryori.Length)]; int onaji = 0; foreach (var z in kyaku) if (z != q && z.k == Kyo.Matu && z.ryori == q.ryori) onaji++; if (onaji == 0 || r.F() < .3f) break; } }
            }
            int am = amari.IndexOf(q.ryori); if (am >= 0) amari.RemoveAt(am); else tyumon.Add(q); q.gmax = q.gaman = men.gaman * yuru * (q.kata > 0 ? 1.1f : 1); q.kie = MIERU * yuru * yuru; q.k = Kyo.Iu; q.t = 0; K("iu", q.x, q.y, q.ryori, q);
        }

        void KyakuSusumu(float dt)
        {
            for (int i = 0; i < kyaku.Count; i++)
            {
                var q = kyaku[i]; q.t += dt; q.kie -= dt; switch (q.k)
                {
                    case Kyo.Kuru: if (Susumi(q, 92 * dt)) { q.x = ma.SX(q.seki); q.y = ma.SY(q.seki); if (!men.saigo) Tyumon(q, false); else q.k = Kyo.Taberu; } break;
                    case Kyo.Seki: if (Susumi(q, 84 * dt)) { q.x = ma.SX(q.seki); q.y = ma.SY(q.seki); q.k = Kyo.Matu; q.t = 1; K("suwaru", q.x, q.y, 0, q); } break;
                    case Kyo.Iu: if (q.t > .7f) q.k = Kyo.Matu; break;
                    case Kyo.Matu:
                        if (kaki <= 0) { float s = q.gaman; q.gaman -= dt; if (q.gaman / q.gmax < .25f && s / q.gmax >= .25f) K("iraira", q.x, q.y, 0, q); }
                        if (q.gaman <= 0) { kaetta++; tuzuki = 0; ten = Math.Max(0, ten - 50); Torikesu(q); K("akirame", q.x, q.y, 0, q); Kaeri(q, false); } break;
                    case Kyo.Taberu: if (men.saigo) break; if (q.t > men.taberu) { if (!q.oiwai && q.okawari < 1 && nokori > 14 && r.F() < men.okawari) Tyumon(q, true); else { K("gotisou", q.x, q.y, 0, q); Kaeri(q, true); } } break;
                    default: if (Susumi(q, (q.k == Kyo.Kaeru ? 96 : 70) * dt)) { kyaku.RemoveAt(i--); } break;
                }
            }
        }
        /// <summary>帰ってしまった人の注文を、とり消す。もう出来ていたら、つぎの人がそれを頼む</summary>
        void Torikesu(Kyaku q) { if (tyumon.Remove(q)) return; for (int i = 0; i < hi.Count; i++) if (hi[i].q == q) { hi.RemoveAt(i); return; } amari.Add(q.ryori); }
        void Sekigae()
        {
            var a = new List<Kyaku>(); foreach (var q in kyaku) if (q.k == Kyo.Matu && q.Nokori > .4f && q.t > 1.5f) a.Add(q); var s = new List<int>(); for (int i = 0; i < 12; i++) if (Seki(i) == null) s.Add(i); if (a.Count == 0 || s.Count == 0) { sekiT = 2; return; } var z = a[r.I(a.Count)]; z.y = ma.ty[z.seki / 2] - Ma.HU - 6; z.seki = s[r.I(s.Count)]; z.k = Kyo.Seki; z.kie = 0; Muke(z, z.seki); K("sekigae", z.x, z.y, 0, z); sekiT = men.sekigae * (.8f + .4f * r.F());
        }

        // ---- 台所 ----
        void Daidokoro(float dt)
        {
            while (hi.Count < men.hi && tyumon.Count > 0) { int i = r.I(Math.Min(tyumon.Count, 2)); hi.Add(new Hi { q = tyumon[i], ryori = tyumon[i].ryori, t = men.tukuru * (.8f + .5f * r.F()) }); tyumon.RemoveAt(i); }
            for (int i = 0; i < hi.Count; i++) { var h = hi[i]; h.t -= dt; hi[i] = h; if (h.t > 0) continue; int s = -1, k0 = r.I(3) + 1; for (int j = 0; j < tana.Length && s < 0; j++) { int z = (k0 + j) % tana.Length; if (tana[z] == null) s = z; } if (s < 0) { h.t = .2f; hi[i] = h; continue; } tana[s] = new Sara { ryori = h.ryori, moto = h.q }; K("deki", ma.KX(s), ma.dai, h.ryori); hi.RemoveAt(i--); }
            for (int i = 0; i < tana.Length; i++) if (tana[i] != null) { tana[i].t += dt; if (men.futa && !tana[i].futa && tana[i].t > FUTA) { tana[i].futa = true; K("futa", ma.KX(i), ma.dai); } }
        }
        public void Oku(int s, int ryori) { tana[s] = new Sara { ryori = ryori }; K("deki", ma.KX(s), ma.dai, ryori); }

        // ---- 働く人 ----
        /// <summary>歩く。(ax, ay) は向き（長さ 1 まで）</summary>
        public void Aruku(Ko c, float ax, float ay, float dt)
        {
            if (c.bikkuri > 0) return; float l = (float)Math.Sqrt(ax * ax + ay * ay); if (l < .05f) return; if (l > 1) { ax /= l; ay /= l; } float v = c.Hayasa * dt, mx = c.x, my = c.y, nx = c.x + ax * v, ny = c.y + ay * v; if (ma.Aku(nx, ny)) { c.x = nx; c.y = ny; } else if (Math.Abs(ax) > .05f && ma.Aku(nx, c.y)) c.x = nx; else if (Math.Abs(ay) > .05f && ma.Aku(c.x, ny)) c.y = ny;
            else { float s = v * .8f; if (Math.Abs(ax) > Math.Abs(ay)) { for (int d = -1; d <= 1; d += 2) for (int j = 1; j <= 5; j++) if (ma.Aku(nx, c.y + d * j * 4)) { if (ma.Aku(c.x, c.y + d * s)) c.y += d * s; d = 2; break; } } else for (int d = -1; d <= 1; d += 2) for (int j = 1; j <= 5; j++) if (ma.Aku(c.x + d * j * 4, ny)) { if (ma.Aku(c.x + d * s, c.y)) c.x += d * s; d = 2; break; } }      // 角に引っかかったら、すべるように回る
            float ido = Ma.D(mx, my, c.x, c.y); if (ido > .01f) { c.aruku += ido; c.ugoku = true; } if (Math.Abs(ax) > .15f) c.hidari = ax < 0;
        }
        public void Tomaru(Ko c) { c.miti = null; c.mokuK = c.mokuH = -1; c.yotei.Clear(); }
        /// <summary>行き先をさす。tana = 棚の番号、seki = 席の番号（使わない方は -1）。ato = いまの行き先のあとに足す</summary>
        public void Sasu(Ko c, int tn, int s, bool ato = false)
        {
            if (ato && (c.mokuK >= 0 || c.mokuH >= 0)) { if (c.yotei.Count < 4) c.yotei.Add(new[] { tn, s }); return; } c.mokuK = tn; c.mokuH = s; float n, n2; if (tn >= 0) { c.miti = ma.Miti(c.x, c.y, ma.KX(tn), ma.KY + 4, out n); return; }
            float sx = ma.SX(s), ty = ma.ty[s / 2]; var a = ma.Miti(c.x, c.y, sx, ty + Ma.HS + 7, out n); var b = ma.Miti(c.x, c.y, sx, ty - Ma.HU - 6, out n2); c.miti = n <= n2 + 10 ? a : b;
        }
        public void Iku(Ko c, float x, float y) { Tomaru(c); for (int i = 0; i < 24 && !ma.Aku(x, y); i++) y += y > ma.dai + 60 && i < 12 ? 3 : -6; if (!ma.Aku(x, y)) return; float n; c.miti = ma.Miti(c.x, c.y, x, y, out n); }
        void KoSusumu(Ko c, float dt)
        {
            c.okiT += dt; if (c.bikkuri > 0) { c.bikkuri -= dt; return; } if (c.miti == null) { if (c.yotei.Count > 0) { var y = c.yotei[0]; c.yotei.RemoveAt(0); Sasu(c, y[0], y[1]); } return; }
            if (c.mokuK >= 0 && ma.TodokuTana(c.x, c.y, c.mokuK) && Math.Abs(c.x - ma.KX(c.mokuK)) < 12 || c.mokuH >= 0 && ma.Todoku(c.x, c.y, c.mokuH) && Math.Abs(c.x - ma.SX(c.mokuH)) < 22) { int k = c.mokuK, h = c.mokuH; c.miti = null; c.mokuK = c.mokuH = -1; if (k >= 0) Toru(c, k); else Watasu(c, Seki(h)); return; }
            float nokoru = c.Hayasa * dt; while (c.miti.Count >= 2) { float a = c.miti[0] - c.x, b = c.miti[1] - c.y, d = (float)Math.Sqrt(a * a + b * b); if (d <= 2.5f) { c.miti.RemoveRange(0, 2); continue; } float v = Math.Min(1, d / nokoru), mx = c.x, my = c.y; Aruku(c, a / d * v, b / d * v, dt); if (Ma.D(mx, my, c.x, c.y) < .02f) c.miti.Clear(); return; } c.miti = null; c.mokuK = c.mokuH = -1;
        }
        public bool Toru(Ko c, int k)
        {
            var s = tana[k]; if (s == null) return false; if (c.te.Count >= c.Moteru) { K("ippai", c.x, c.y, 0, null, c); return false; } tana[k] = null; c.te.Add(s); c.okiT = 0; if (c.x < ma.KX(k) - 4) c.hidari = false; else if (c.x > ma.KX(k) + 4) c.hidari = true; K("toru", ma.KX(k), ma.dai, c.te.Count, null, c); return true;
        }
        /// <summary>席の人に渡す。手ぶらなら、注文を聞きなおす</summary>
        public bool Watasu(Ko c, Kyaku q)
        {
            if (q == null || q.k != Kyo.Matu) return false; c.hidari = q.x < c.x; if (c.te.Count == 0) { q.kie = MIERU; K("kiku", q.x, q.y, 0, q, c); return true; }
            int i = c.te.FindIndex(s => s.ryori == q.ryori); if (i < 0) { matigai++; tuzuki = 0; c.bikkuri = .55f; Tomaru(c); q.gaman = Math.Max(3, q.gaman - q.gmax * .12f); q.kie = Math.Max(q.kie, 1.6f); K("tigau", q.x, q.y, 0, q, c); return false; }
            var z = c.te[i]; c.te.RemoveAt(i); c.okiT = 0; q.k = Kyo.Taberu; q.t = 0; todoketa++; tuzuki++; tuzukiMax = Math.Max(tuzukiMax, tuzuki); int p = (100 + (int)(q.Nokori * 5) * 10 + Math.Min(tuzuki - 1, 10) * 10) * (kaki > 0 ? 2 : 1); q.oiwai = false; if (!men.saigo) ten += p; K("todoku", q.x, q.y, p, q, c);
            if (!men.saigo && tuzuki % WA == 0) { kaki = 6; foreach (var v in kyaku) if (v.k == Kyo.Matu) v.gaman = Math.Min(v.gmax, v.gaman + v.gmax * .25f); K("wa", c.x, c.y, tuzuki, q, c); } return true;
        }
        /// <summary>そばの棚か席に、手をのばす（キーで遊ぶ時）。いちばん近い物</summary>
        public bool Te(Ko c)
        {
            int k, s; Soba(c, out k, out s); Tomaru(c); if (s >= 0) return Watasu(c, Seki(s)); if (k >= 0) return Toru(c, k); return false;
        }
        /// <summary>いま手をのばしたら、どこへとどくか。k = 棚、s = 席（無ければ -1）</summary>
        public void Soba(Ko c, out int k, out int s)
        {
            k = s = -1; float m = 1e9f; for (int i = 0; i < 12; i++) { var q = Seki(i); if (q == null || q.k != Kyo.Matu || !ma.Todoku(c.x, c.y, i)) continue; float d = Ma.D(c.x, c.y, ma.SX(i), ma.SY(i)) - (c.te.Exists(z => z.ryori == q.ryori && !z.futa) && Mieru(q) > 0 ? 14 : 0); if (d < m) { m = d; s = i; } }
            float mk = 1e9f; if (c.te.Count < c.Moteru) for (int i = 0; i < tana.Length; i++) if (tana[i] != null && ma.TodokuTana(c.x, c.y, i)) { float d = Math.Abs(c.x - ma.KX(i)); if (d < mk) { mk = d; k = i; } } if (k >= 0 && s >= 0) { if (c.y < ma.dai + 46 && c.te.Count == 0 || mk < 14 && c.y < ma.dai + 34) s = -1; else k = -1; }
        }
        public void Koutai() { if (ko.Length < 2) return; ima = 1 - ima; K("koutai", ko[ima].x, ko[ima].y, ima, null, ko[ima]); }

        // ---- 1 こま ----
        public void Susumu(float dt)
        {
            if (owari) return; t += dt; if (!men.saigo) { nokori -= dt; if (nokori <= 0) { nokori = 0; owari = true; K("owari", 0, 0); return; } if ((kuruT -= dt) <= 0 && nokori > 11) Kuru(); if ((sekiT -= dt) <= 0) Sekigae(); Daidokoro(dt); } if (kaki > 0) { kaki -= dt; if (kaki <= 0) K("waowari", 0, 0); } foreach (var c in ko) { c.ugoku = false; KoSusumu(c, dt); } KyakuSusumu(dt);
        }
        /// <summary>画面の向きが変わった。席はそのまま、人の場所だけを移す</summary>
        public void Kaeru(Ma m)
        {
            var o = ma; ma = m; foreach (var c in ko) { Tomaru(c); float fx = (c.x - o.x0) / (o.x1 - o.x0), fy = (c.y - o.dai) / (o.soko - o.dai); c.x = m.x0 + fx * (m.x1 - m.x0); c.y = m.dai + fy * (m.soko - m.dai); for (int i = 0; i < 60 && !m.Aku(c.x, c.y); i++) { c.y = m.KY + 4; c.x = m.cx; } }
            for (int i = 0; i < kyaku.Count; i++) { var q = kyaku[i]; if (q.Suwaru || q.k == Kyo.Kuru || q.k == Kyo.Seki) { q.x = m.SX(q.seki); q.y = m.SY(q.seki); q.miti = null; } else kyaku.RemoveAt(i--); }
        }
        public int Hosi() { int n = 0; foreach (int h in men.hosi) if (ten >= h) n++; return n; }
    }
}
