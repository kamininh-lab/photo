// 遊ぶ画面の、かき方と、とどけ終わったあと（走った道を、はじめから一息に駆けぬける）
using System;
using System.Collections.Generic;

namespace Todoke
{
    public sealed partial class Dai
    {
        // ---- とどけ終わり ----
        struct Asi { public float x, y, x1, y1; public bool tobu, flip; public int iri, ima; } readonly List<Asi> kake = new List<Asi>(); float kaT, kaS; int kaI; int k3; float[] hoT = { 9, 9, 9 };
        void KatiHajime()
        {
            if (mihonAsobi) { app.Dai(); return; } app.Kekka(this); app.pg.Kyoku("", 0); kake.Clear(); var z = new Ban(men); bool fl = h.flip; foreach (int d in b.te) { int a = z.ima, i, s; bool tb_; z.Miru(d, out i, out s, out tb_); z.Aruku(d); if (d == 1) fl = false; if (d == 3) fl = true; kake.Add(new Asi { x = mt.CX(a), y = mt.AY(a), x1 = mt.CX(i), y1 = mt.AY(i), tobu = tb_, flip = fl, iri = i, ima = s }); } kaS = M.Clamp(3.1f / kake.Count, .068f, .15f); kaI = -1; kaT = -.75f; h.Do(men.asa ? "ando" : "yatta", 0); if (men.asa) { app.KaiwaHe("musubi"); return; } O("tuita", 0, .9f); tb.Hajike(h.x, h.y - 20, 16, 90);
        }
        void KatiSusumu(float dt, ref Te q)
        {
            if (men.asa) return; if ((q.osu || q.kettei) && dT > .5f && kaI < kake.Count) kaT = kaS * kake.Count; kaT += dt; int n = (int)M.Floor(kaT / kaS); if (kaT < 0) return; if (kaI < 0) { h.Do("hasiru", 0); }
            while (kaI < n && kaI < kake.Count - 1) { kaI++; var a = kake[kaI]; if (kaT < kaS * kake.Count) { O("aruku", FUSI[kaI % FUSI.Length], .9f); O("kakeru", 0, .25f); } tb.Hajike(a.x1, a.y1 - 6, 4, 62); if (Array.IndexOf(men.toguti, a.ima) >= 0) { tb.Hajike(a.x1, a.y1 - 20, 8, 90); O("tiriri", kaI % 7, .4f); } }
            if (kaI >= 0) { var a = kake[Math.Min(kaI, kake.Count - 1)]; float k = M.C1((kaT - kaI * kaS) / kaS); h.x = M.Lerp(a.x, a.x1, k); h.y = M.Lerp(a.y, a.y1, k); h.hop = a.tobu ? k * .999f : 0; h.flip = a.flip; }
            if (kaT > kaS * kake.Count) { h.x = mt.CX(b.ima); h.y = mt.AY(b.ima); h.hop = 0; h.Do("yatta", 0); O("kati", 0, .9f); for (int i = 0; i < 30; i++) tb.Hana(M.R(0, E.VW), M.R(-60, E.VH * .6f)); k3 = 0; Dn(D.Kekka); er = new Erabu(); er.Add("tugi", "つぎへ").Add("mou", "もう いちど").Add("men", "面を えらぶ"); }
        }
        void KekkaSusumu(float dt, ref Te q)
        {
            float x, y, w, hh; Ban_(out x, out y, out w, out hh); if (tate) er.Tate(cx, y + 150, 190, 32, 8); else er.Yoko(cx, y + hh - 38, 112, 27, 10); for (int i = 0; i < 3; i++) { hoT[i] += dt; if (k3 == i && dT > .9f + i * .35f) { k3++; if (b.Hosi(i)) { hoT[i] = 0; O("hosi", i, .8f); } } } if (dT < .7f) return; var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r == "tugi") app.Tugi(this); else if (r == "mou") app.Mou(this); else app.MenErabi();
        }
        void Ban_(out float x, out float y, out float w, out float hh) { w = tate ? E.VW - 32 : 392; hh = tate ? 280 : 168; x = M.Floor(cx - w * .5f); y = M.Floor(E.VH * .5f - hh * .5f) + (tate ? 20 : 22); }

        // ---- かく ----
        public override void Kaku()
        {
            mt.Kaku(); foreach (int i in men.toguti) { bool on = b.ato[i] && (ut >= 1 || i != b.ima); if (!on) { if (koT < 1.6f && ((int)(koT * 6) & 1) == 0) Tubu.Akari(E.fg, mt.CX(i), mt.CY(i) - 30, 30, E.C(0xffc060, .6f)); continue; } float k = mt.hm[i]; Tubu.Akari(E.hikari, mt.CX(i), mt.CY(i) - 12, 30, E.C(0xa03850, .5f * k)); E.X(E.fg, E.Get("hana2"), mt.CX(i), mt.CY(i) - 13 - (1 - k) * 12, .55f + .45f * k, .55f + .45f * k); }
            if (men.asa) for (int j = 1; j < men.h; j += 2) for (int i = 0; i < men.w; i++) { int k = j * men.w + i; if (men.Ji(k) == '#') E.D(E.fg, E.Get("hana1"), mt.CX(k) + 8, mt.CY(k) + 15); }
            for (int i = 0; i < men.suna.Length; i++) { int k = men.suna[i]; if (b.ato[k] && (ut >= 1 || k != b.ima)) continue; float y = mt.CY(k) - 9 + M.Floor(M.Sin(t * 2.4f + i) * 2); Tubu.Akari(E.fg, mt.CX(k), y, 18, E.C(0xffe080, .34f)); E.D(E.Get("sunaS"), mt.CX(k), y); if (M.R() < .02f) tb.Kirari(mt.CX(k), y, E.C(0xfff0b0), 8, 4); }
            if (!men.asa) for (int i = 0; i < men.w * men.h; i++) if (men.net[i] >= 0) { bool a = men.Ji(i) == 'a'; if (!b.ato[i]) { Tubu.Akari(E.fg, mt.CX(i), mt.CY(i) + 6, 22, E.C(a ? 0x58e0d0 : 0xffa850, .30f + .10f * M.Sin(t * 2.2f + i))); Me(mt.CX(i), mt.CY(i) + 4, i); } Tubu.Akari(E.hikari, mt.CX(i), mt.CY(i) + 6, 44, E.C(a ? 0x207a78 : 0x8a5420, .6f)); }
            if (te != null && dan == D.Asobu) { int p = b.ima; for (int i = 0; i < te.Count; i++) { bool tb_; int s = b.Saki(p, te[i], out tb_); if (s < 0) break; float a = M.C1(M.Sin(tiT * 5 - i * .9f) * .5f + .6f); float X = mt.CX(s), Y = mt.CY(s); Tubu.Akari(E.fg, X, Y, 22, E.C(0xffe890, .45f * a)); E.D(E.Get("key_" + new[] { "ue", "migi", "sita", "hidari" }[te[i]]), X, Y, E.C(0xffffff, .5f + .5f * a)); p = men.net[s] >= 0 ? men.net[s] : s; } }
            if (dan == D.Asobu && !men.asa) { float a = .5f + .3f * M.Sin(t * 3.4f); for (int d = 0; d < 4; d++) { int i, s; bool tb_; if (ut >= 1 && b.Miru(d, out i, out s, out tb_) >= Kekka.Susumu) Waku(i, E.C(0xfff2c0, a)); } }
            Mimawari(); tb.Kaku(); if (dan != D.Kati || kaI < 0) h.Kaku(); else { for (int k = 3; k >= 1; k--) { float T = kaT - k * .035f; int n = (int)M.Floor(T / kaS); if (n < 0 || n >= kake.Count) continue; var a = kake[n]; float u = M.C1(T / kaS - n); E.D(E.fg, E.Get("c13"), M.Lerp(a.x, a.x1, u), M.Lerp(a.y, a.y1, u) - (a.tobu ? M.Sin(u * M.PI) * 12 : 0), E.C(0xff8090, .34f - k * .08f), 120, 0, a.flip); } h.Kaku(); }
            if (!men.asa) Tubu.Akari(E.hikari, h.x, h.y - 16, 58, E.C(0x605048, .55f)); if (mituT < .6f) { E.Hako(0, 0, E.VW, E.VH, E.C(0xff3c90, .16f * (1 - mituT / .6f))); }
            Hud(); if (dan == D.Hajime) HajimeKaku(); if (dan == D.Kekka) KekkaKaku(); if (dan == D.Yasumi) { E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .62f)); E.FutoNaka(cx, E.VH * .5f - er.b.Count * 16 - 18, "ひとやすみ", 0xffffff, 0xffe97c, 0x0c1a44); er.Kaku(); }
        }
        static void Me(float x, float y, int i) { float q = M.Fr(App.Toki * .23f + i * .37f); if (q > .5f || q > .2f && q < .23f) return; E.Hako(x - 4, y, 2, 2, E.C(0xffd070)); E.Hako(x + 3, y, 2, 2, E.C(0xffd070)); }
        void Waku(int i, uint c) { float x = mt.CX(i), y = mt.CY(i); for (int a = -1; a <= 1; a += 2) for (int d = -1; d <= 1; d += 2) { E.Hako(a < 0 ? x - 19 : x + 13, d < 0 ? y - 17 : y + 15, 6, 2, c); E.Hako(a < 0 ? x - 19 : x + 17, d < 0 ? y - 17 : y + 11, 2, 6, c); } }
        void Mimawari()
        {
            for (int k = 0; k < men.mawari.Length; k++)
            {
                int ho = b.ho, L = men.mawari[k].Length, a = b.Mawari(k, ho), z = b.Mawari(k, ho + 1), m = ut < 1 ? modori ? b.Mawari(k, ho + 1) : b.Mawari(k, Math.Max(0, ho - 1)) : a; if (dan == D.Kati || dan == D.Kekka) m = a; float u = M.C1(ut), x = M.Lerp(mt.CX(m), mt.CX(a), u), y = M.Lerp(mt.AY(m), mt.AY(a), u); int dx = Math.Sign(mt.CX(z) - mt.CX(a)), dy = Math.Sign(mt.CY(z) - mt.CY(a)); string n = dx != 0 ? "kis" : dy < 0 ? "kib" : "kif"; int f = ut < 1 ? (int)(t * 12) & 3 : ((int)(t * 1.6f) & 1) * 2;
                if (dan < D.Kati) { float p = .55f + .25f * M.Sin(t * 5); Tubu.Akari(E.fg, mt.CX(z), mt.CY(z) + 2, 26, E.C(0xff5cb0, .55f * p)); E.Hako(mt.CX(z) - 17, mt.CY(z) - 15, 34, 30, E.C(0xff4ca8, .34f * p)); Waku(z, E.C(0xff7cc4, p)); Tubu.Suji(x + dx * 12, y - 18, mt.CX(z) + dx * 14, mt.CY(z) + 6 + dy * 10, 16, 0xffd8c0, .8f); }
                Tubu.Akari(E.hikari, x + dx * 20, y - 6, 60, E.C(0xa07068, .8f)); E.Hako(E.fg, x - 12, y - 2, 24, 4, E.C(0x05060f, .4f)); E.D(E.Get(n + f), x, y + 2, E.SIRO, 0, 0, dx < 0); if (mituT < .7f) E.FutoNaka(x, y - 70, "！", 0xffffff, 0xff8cc8, 0x5a0c3c);
            }
        }
        void Fuda(Botan q, string ic, bool on) { bool naka = false; E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), q.x, q.y + (on ? M.Floor(M.Sin(t * 8) * 1.5f) : 0), q.w, q.h, 9, E.C(0xffffff, naka ? 1 : .94f)); float w = E.Haba(12, q.ji) + 18, x = q.x + (q.w - w) * .5f; E.D(E.Get("ic_" + ic), x + 6, q.y + q.h * .5f); E.Moji(12, x + 18, q.y + q.h * .5f - 7, q.ji, E.C(0xffffff), 9999, 0, E.C(0x0a1434)); }
        void Hud()
        {
            if (men.asa) { if (dan == D.Asobu && b.ho < 3 && t > 1.2f) Kotoba("灯りの ついた 道を、家まで", 1); E.D(E.Get("ic_pause"), bP.x + 16, bP.y + 14); return; }
            string no = men.no + "　" + men.na; float w = Math.Max(E.HabaF(no) + 26, 118); E.Mado(E.Get("mado_ban"), 6, 5, w, 32, 11); E.Futo(18, 11, no, 0xffffff, 0xbfe4ff, 0x0c1a44); E.Mado(E.Get("mado_osu"), bP.x, bP.y, bP.w, bP.h, 9); E.D(E.Get("ic_pause"), bP.x + 16, bP.y + 13);
            // 戸口の数だけ、家のしるし。とどけたら花になる
            int n = men.toguti.Length, d = n - b.Nokori; float x = tate ? 14 : 12, y = tate ? 50 : 52; { int g = n > 4 ? 2 : 1; float W = tate ? n * 19 + men.suna.Length * 20 + 22 : Math.Max(Math.Min(n, 4), men.suna.Length) * 20 + 14, H_ = tate ? 24 : g * 19 + 26; E.Mado(E.Get("mado_ban"), x - 7, y - 12, W, H_, 11, E.C(0xffffff, .92f)); } for (int i = 0; i < n; i++) { float X = x + (tate ? i * 19 : i % 4 * 20) + 6, Y = y + (tate ? 0 : i / 4 * 19); if (i < d) E.D(E.Get("hana1"), X, Y); else E.D(E.Get("ic_ie"), X, Y, E.C(0xffcc66)); } float sy = tate ? y : y + (n > 4 ? 38 : 19), sx = tate ? x + n * 19 + 12 : x; for (int i = 0; i < men.suna.Length; i++) { bool on = i < b.Suna; E.D(E.Get("sunaS"), sx + 6 + i * 20, sy, on ? E.SIRO : E.C(0x5868a0, .9f)); }
            if (Sioari) { bool hi = Ban.Hiku(b.ho); int na = Ban.SIO - b.ho % Ban.SIO; float X = tate ? 7 : 5, Y = tate ? 66 : sy + 18; E.Mado(E.Get("mado_ban"), X, Y, 104, 30, 11); E.Moji(12, X + 10, Y + 8, hi ? "引き潮" : "満ち潮", E.C(hi ? 0xbfeee4 : 0x6fc0fb), 9999, 0, E.C(0x05060f)); for (int i = 0; i < 3; i++) E.Hako(X + 56 + i * 13, Y + 11, 10, 8, E.C(i < na ? hi ? 0xa4f4e4 : 0x3f92ea : 0x1a2448)); }
            if (dan != D.Asobu) return; bool iki = !b.Ugokeru || teModoru > 0 && tiT < 4 && te == null; Fuda(bM, "modoru", iki); Fuda(bN, "nao", false); Fuda(bT, "te", false); if (app.sousa) { }
            if (msT < 2.6f) Kotoba(ms, M.C1((2.6f - msT) * 4)); else if (b.ho < 4 && OSIE[men.no] != "") Kotoba(OSIE[men.no], 1);
        }
        void Kotoba(string s, float a) { float w = E.Haba(12, s); if (w > E.VW - 40) { s = Moji.Oru(12, s, E.VW - 60); w = E.Haba(12, s); } int g = 1; foreach (var c in s) if (c == '\n') g++; float hh = 12 + g * 15, x = M.Floor(cx - w * .5f - 13), y = tate ? E.VH - 66 - hh : E.VH - hh - 2; if (!tate && x + w + 26 > E.VW - 112) x = E.VW - 118 - w - 26; if (x < 4) x = 4; E.Mado(E.Get("mado_ban"), x, y, w + 26, hh, 11, E.C(0xffffff, a)); E.Moji(12, x + 13, y + 7, s, E.C(0xf4fbff, a), 9999, 15); }
        void HajimeKaku() { if (men.asa) { E.Hako(0, 0, E.VW, E.VH, E.C(0xfff0d8, .7f * (1 - M.C1(dT / .5f)))); return; } float k = M.Out(dT / .3f) * (1 - M.In((dT - 1.15f) / .3f)), y = M.Floor(E.VH * .42f); E.Hako(0, y - 28 * k, E.VW, 56 * k, E.C(0x0a1434, .86f)); E.Hako(0, y - 28 * k, E.VW, 2, E.C(0xe65a60, k)); E.Hako(0, y + 28 * k - 2, E.VW, 2, E.C(0xe65a60, k)); if (k < .6f) return; E.FutoNaka(cx, y - 8, men.na, 0xffffff, 0xffd4b0, 0x4a1030); E.D(E.Get("hana2"), cx - E.HabaF(men.na) * .5f - 24, y); E.D(E.Get("hana2"), cx + E.HabaF(men.na) * .5f + 24, y); }
        void KekkaKaku()
        {
            float x, y, w, hh, k = M.Back(M.C1(dT / .35f), 1.2f); Ban_(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .42f * M.C1(dT * 3))); var s = E.Get(b.Hosi(2) ? "k_zenbu" : "k_kati"); E.Mado(E.Get("mado_ban"), x, y + (1 - k) * 40, w, hh, 11, E.C(0xffffff, M.C1(dT * 5))); E.X(s, cx, y - 2, k, k); if (dT < .35f) return;
            string[] a = { "戸口へ　" + (men.toguti.Length - b.Nokori) + "/" + men.toguti.Length, "星砂　" + b.Suna + "/" + men.suna.Length, "歩いた 道　" + b.Aruita + "/" + men.miti }; for (int i = 0; i < 3; i++) { float X = x + (tate ? 46 : 62), Y = y + 36 + i * (tate ? 34 : 29); bool on = b.Hosi(i) && k3 > i; float z = on ? 1 + .8f * M.C1(1 - hoT[i] / .22f) : 1; E.X(E.Get(on ? "hosi1" : "hosi0"), X, Y + 8, z, z, 0, E.SIRO, 0, hoT[i] < .12f ? 200 : 0); E.Futo(X + 24, Y, a[i], 0xffffff, on ? 0xffe97c : 0xa8b8d8, 0x0c1a44); } er.Kaku(M.C1((dT - .5f) * 4));
        }
    }
}
