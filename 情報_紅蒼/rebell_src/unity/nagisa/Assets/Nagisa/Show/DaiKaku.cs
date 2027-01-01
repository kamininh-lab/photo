// 遊ぶ画面の描き方
using System;

namespace Nagisa
{
    public sealed partial class Dai
    {
        void Mn(int k, float x, float y, float sx = 1, float sy = 1, uint c = E.SIRO, int flash = 0) { if (sx == 1 && sy == 1) E.D(mo[k], x, y, c, 0, flash); else E.X(mo[k], x, y, sx, sy, 0, c, 0, flash); }
        public override void Kaku()
        {
            hm.Kaku(); float ue = Y(Ban.TAKA - 1) - 14; if (men.tuki) JunKaku(); hm.KoKaku(false); if (!men.tuki) hm.Terasu(hm.ToX, hm.ToY, 18); else hm.Terasu(JunX, JunY + 28, 18);
            BanKaku(ue); h.Kaku(); l.Kaku(); hm.KoKaku(); SimaiSirusi(); tb.Kaku(); hm.Mae(); if (men.tuki && sgT <= 0) E.D(E.Get("jun" + ((int)(t * 20) % 3)), JunX, JunY);
            if (hakuT < .7f) E.Hako(0, 0, E.VW, E.VH, E.C(0xffffff, .85f * (1 - hakuT / .7f))); Joho(); if (obiT < .8f) ObiKaku(); KoeKaku(); if (dan == D.Hajime) HajimeKaku(); if (dan == D.Kati && men.tuki) E.Hako(0, 0, E.VW, E.VH, E.C(0xffffff, M.C1((dT - 2.4f) / .9f))); if (dan == D.Kekka) KekkaKaku(); if (dan == D.Yasumi) { E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .62f)); float q = er.b.Count * 31 + 52; E.Mado(E.Get("mado_ban"), cx - 110, E.VH * .5f - q * .5f - 6, 220, q, 11); E.FutoNaka(cx, E.VH * .5f - q * .5f + 6, "ひとやすみ", 0xffffff, 0xbfe4ff, 0x0c1a44); er.Kaku(); } if (mihonAsobi) { E.FutoNaka(cx, E.VH * .5f - 20, "デモ", 0xffffff, 0xffe97c, 0x0c1a44, .5f + .5f * M.Sin(t * 4)); }
        }

        // ---- 盤 ----
        void BanKaku(float ue)
        {
            float w = sp * 3 + 46, x0 = cx - w * .5f, ha = haT > 0 ? M.Sin(haT * 70) * 3 * haT : 0; E.Hako(E.fg, x0, ue - 34, w, py - ue + 34, E.C(0x060a22, .50f)); for (int i = 0; i < 2; i++) { float x = i == 0 ? x0 - 1 : x0 + w; E.Hako(E.fg, x, ue - 34, 1, py - ue + 34, E.C(0x9dc4ea, .55f)); } E.Hako(E.fg, x0, ue - 34, w, 1, E.C(0x9dc4ea, .4f)); E.Hako(E.fg, x0 + 1, ue - 33, w - 2, 22, E.C(0x24508a, .28f));
            // あぶない高さの線
            int tk = g.ban.H(g.ban.Takai()); bool abu = tk >= 7 && dan == D.Asobu; for (float x = x0 + 3; x < x0 + w - 4; x += 8) E.Hako(E.fg, x, ue - 9, 4, 1, E.C(abu ? 0xff6a72 : 0x5a86b0, abu ? .6f + .4f * M.Sin(t * 9) : .6f));
            for (int c = 0; c < 4; c++) { float x = X(c); bool aka = g.aka == c, mae = g.akaMae == c && g.akaMae != g.aka && men.aka > 0 && dan == D.Asobu; E.Hako(E.fg, x - 19, ue - 10, 38, py - ue + 10, E.C(aka ? 0xffd8ee : 0x5aa4e0, aka ? .20f : .07f)); if (mae && (int)(t * 6) % 2 == 0) { for (float y = ue - 6; y < py - 4; y += 10) { E.Hako(E.fg, x - 20, y, 1, 5, E.C(0xff6cc0, .9f)); E.Hako(E.fg, x + 19, y, 1, 5, E.C(0xff6cc0, .9f)); } } }
            // つぎに落ちてくる物
            if (dan != D.Kati && !g.saigo && dan != D.Make) for (int i = 0; i < 2; i++) { float x = X(g.tugiC[i]), y = ue - 22; E.X(mo[g.tugiK[i]], x, y, .75f, .75f, 0, E.C(0xffffff, .78f)); }
            // 落ちる先の影
            foreach (var o in g.oti) { float gx = X(o.c), gy = Y(g.ban.H(o.c)) + 9; if (o.y - g.ban.H(o.c) > .5f) { E.Hako(E.fg, gx - 13, gy, 26, 2, E.C(Iro.AKA[o.k], .30f + .15f * M.Sin(t * 8))); } }
            for (int p = 0; p < 2; p++) for (int c = 0; c < 4; c++) if (ky[c] < -.3f == (p == 1)) Retu(c, ha);
            foreach (var q in oti) { float k = q.okure < .25f && dan == D.Asobu ? M.Sin(q.okure * 80) * 2 : 0; Mn(q.k, X(q.c) + k, Y(q.y), 1, 1, E.SIRO, obiL && dan == D.Asobu ? 90 : 0); if (obiL && dan == D.Asobu) E.D(E.Get("sara"), X(q.c), Y(q.y) + 2, E.C(0xffffff, .4f)); }
            foreach (var o in g.oti) { float x; if (!ox.TryGetValue(o.id, out x)) x = X(o.c); float y = Y(o.y); if (g.isogu) for (int i = 1; i < 4; i++) E.D(mo[o.k], x, y - i * 9, E.C(0xffffff, .28f - i * .07f)); bool sa = g.satuei > 0; if (o.k == Mono.SITA || o.k == Mono.UE) Tubu.Akari(E.fg, x, y, 26, E.C(0xbfe4ff, .30f)); Mn(o.k, x + M.Sin(t * 3 + o.id) * .6f, y, 1, 1, E.SIRO, g.aka == o.c ? 200 : 0); if (sa) Waku(x, y); }
            foreach (var q in tam) TamaKaku(q);
            if (sioT < 1.2f || men.sio > 0 && g.SioMade <= 1) { float a = sioT < 1.2f ? 1 - sioT / 1.2f : .5f + .3f * M.Sin(t * 5), hh = sioT < 1.2f ? 26 * M.Sin(Math.Min(1, sioT * 2.2f) * M.PI * .5f) * a : 5; for (float x = x0; x < x0 + w; x += 4) E.Hako(E.fg, x, M.Floor(py + 6 - hh + M.Sin(x * .12f + t * 5) * 2), 4, hh + 4, E.C(0x3ac0d0, .45f * a)); }
        }
        void Waku(float x, float y) { uint c = E.C(0xffffff, .6f + .4f * M.Sin(t * 10)); for (int i = 0; i < 4; i++) { float a = i % 2 == 0 ? -1 : 1, b = i < 2 ? -1 : 1, px = M.Floor(x + a * 21), qy = M.Floor(y + b * 15); E.Hako(E.fg, a < 0 ? px : px - 5, qy, 6, 1, c); E.Hako(E.fg, px, b < 0 ? qy : qy - 5, 1, 6, c); } }
        void Retu(int c, float ha)
        {
            float x = kx[c] + ha; var k = g.ban.k[c]; int n = k.Count; bool aka = g.aka == c; E.D(E.Get("sara"), x, py + 3 + ky[c] * .5f, E.SIRO, 0, iroT[c] > 0 ? (int)(iroT[c] * 200) : 0); Tubu.Akari(E.hikari, x, py + 4, 34, E.C(0x2a60a0, .5f)); bool abu = n >= 7 && dan == D.Asobu; int tamS = -1; foreach (var q in tam) if (q.c == c && !q.dan1) tamS = (int)q.y;
            for (int i = 0; i < n; i++) { float y = Y(i) + sioY + ky[c] + (abu ? M.Sin(t * 30 + i) * .8f : 0), sy = 1, sx = 1; if (i == n - 1 && tuT[c] < .16f) { float q = tuT[c] / .16f; sy = .78f + .22f * M.Back(q, 2.4f); sx = 2 - sy; y += (1 - sy) * 12; } else if (i >= n - 3 && tuT[c] < .12f) y += M.Sin(tuT[c] / .12f * M.PI) * 1.6f; if (k[i] == Mono.SITA) Tubu.Akari(E.fg, x, y, 30, E.C(0xbfe4ff, .22f + .08f * M.Sin(t * 3))); Mn(k[i], x, y, sx, sy, dan == D.Make ? E.C(0x8088a0) : E.SIRO, aka && akT > .1f ? 214 : 0); }
        }
        void TamaKaku(Tam q)
        {
            float x = X(q.c), y = Y(q.y), T0 = q.T0; if (q.t < T0) { float k = q.t / T0; Tubu.Akari(E.fg, x, y, 40, E.C(0xbfe4ff, .5f * k)); Mn(6, x, y); int nk = q.l.Count; for (int i = 0; i < nk; i++) if (q.t < .04f + (nk - 1 - i) * .05f) Mn(q.l[i], x, Y(q.y + 1 + i)); Mn(7, x, M.Lerp(Y(q.y + nk + 1), y - 4, k * k)); return; }
            float s = q.t - T0, hh = E.Get("tama" + q.z + "0").h, by = y + 14; if (s < .52f) { float z = M.Lerp(.55f, 1, M.Back(M.C1(s / .2f), 2.6f)), yu = s > .2f ? M.Sin(s * 46) * .07f * (1 + q.z * .2f) : 0; Tubu.Akari(E.fg, x, by - hh * .5f, 40 + q.z * 14, E.C(0xd4f0ff, .42f)); Tubu.Akari(E.hikari, x, by - hh * .5f, 90 + q.z * 30, E.C(0x6aa0c0, .9f)); E.X(E.Get("tama" + q.z + (s > .36f ? 2 : s > .22f ? 1 : 0)), x, by, z, z, yu, E.SIRO, 0, s < .1f ? (int)(240 * (1 - s / .1f)) : s > .46f ? 190 : 0); return; }
            float u = (s - .52f) / .48f; uint a = E.C(0xffffff, 1 - u * u); E.X(E.Get("wariu" + q.z), x - 10 * u, by - 40 * M.Out(u), 1, 1, -.5f * u, a); E.X(E.Get("waris" + q.z), x + 3 * u, by + 4 * u, 1, 1, .12f * u, a); Tubu.Akari(E.fg, x, by - hh * .5f, 60 * (1 - u) + 10, E.C(0xa2f7d2, .7f * (1 - u)));
        }
        void JunKaku() { float x = JunX, y = JunY; Tubu.Akari(E.hikari, x, y + 20, 90, E.C(0x904070, .8f)); Tubu.Akari(E.fg, x, y + 26, 20, E.C(0xffd0ec, .7f)); if (g.aka < 0 && x < E.VW + 80 && sgT <= 0) Tubu.Suji(x, y + 28, x + 30 + M.Sin(t * .7f) * 70, GY, 26, 0xffe4f4, .5f); }

        /// <summary>皿のすきまに、操作のしるし</summary>
        void SimaiSirusi()
        {
            if (dan != D.Asobu && dan != D.Hajime || g.make) return; bool ko = app.yubi; string[] kn = { "hidari", "sita", "migi" }; for (int i = 0; i < 3; i++) { if (g.saigo && i != 1) continue; float x = X(i) + sp * .5f, y = py + 3; bool tuyo = g.saigo && sgT > 1.3f || men.no == 1 && kazoe < 4; float b = tuyo ? M.Abs(M.Sin(t * 4)) * 3 : 0; if (i == 1 && g.saigo) { float z = 1.5f + .2f * M.Sin(t * 6); E.X(E.Get("yaji"), x, y + 26, z, z); if (!ko) E.D(E.Get("key_sita"), x, y + 48 + b); continue; } if (tuyo) { E.D(E.Get("yaji"), x, y - b, E.C(0xffffff)); if (!ko) E.D(E.Get("key_" + kn[i]), x, y + (i == 1 ? 22 : 18) - b); } else E.D(E.Get("yaji"), x, y, E.C(0xffffff, .42f)); }
            if (hitoT < 2.6f && hito != null) { var s = hitoL ? l : h; float w = E.Haba(12, hito) + 20, x = M.Clamp(s.x - w * .5f, 6, E.VW - w - 6), y = fy - 26, k = M.Back(M.C1(hitoT / .18f)); if (hitoT > 2.4f) k = (2.6f - hitoT) / .2f; if (k < .5f) return; E.Mado(E.Get("mado_fuki"), x, y, w, 22, 8); E.Moji(12, x + 10, y + 5, hito, E.C(hitoL ? 0x243a8a : 0x8a2444)); }
        }

        // ---- しらせ ----
        void Joho()
        {
            bool ko = men.aite == 0; float x = 8, y = 8, w = tate ? 132 : 138; E.Mado(E.Get("mado_kaiwa"), x, y, w, 78, 9); E.Moji(12, x + 12, y + 9, men.asa ? men.na : men.no + "　" + men.na, E.C(0xbfe4ff)); if (!ko) E.D(E.Get("kame" + ((int)(t * 6) & 3)), x + 24, y + 46, E.SIRO, 0, 0, true); else { E.X(mo[1], x + 20, y + 40, .6f, .6f); E.X(mo[1], x + 30, y + 36, .6f, .6f); }
            float z = kazT < .2f ? 1.35f - kazT * 1.75f : 1; string s = miseru.ToString(); if (z == 1) E.Kazu("dB", x + 44, y + 32, s); else E.Kazu("dB", x + 44, y + 32 - (z - 1) * 16, s, 0, E.SIRO, 110, z); float kw = E.Kazu("dB", 0, -99, s, 0, 0); if (!men.asa) E.Moji(12, x + 48 + kw, y + 37, "/ " + men.mato + (ko ? " 組" : " 匹"), E.C(0xd4e8f6)); else E.Moji(12, x + 48 + kw, y + 37, "匹　最高 " + app.asaHi, E.C(0xd4e8f6));
            E.Moji(12, x + 12, y + 56, g.te + "手", E.C(0xd4e8f6)); if (!men.asa) { bool ok = g.te <= men.par; E.D(E.Get(ok ? "hosis1" : "hosis0"), x + 50, y + 62); E.Moji(12, x + 60, y + 56, men.par + "手まで", E.C(ok ? 0xffe97c : 0x5a7aa0)); }
            E.D(E.Get("ic_pause"), E.VW - 19, 17, E.C(0xffffff, .9f));
            // 潮と、灯り
            if (men.sio > 0) { float px = E.VW - (tate ? 176 : 162), q = tate ? 34 : 32, pw = tate ? 168 : 154; int nk = Math.Min(99, g.SioMade); bool sg = nk <= 1; E.Mado(E.Get("mado_kaiwa"), px, q, pw, 52, 9, E.SIRO, sg && (int)(t * 5) % 2 == 0 ? 60 : 0); E.D(E.Get("ic_sio"), px + 17, q + 14); E.Moji(12, px + 28, q + 8, nk <= 0 ? "この手で、潮が 満ちる" : "潮まで　あと " + nk + "手", E.C(sg ? 0xffb4a0 : 0xbfe4ff)); for (int c = 0; c < 4; c++) E.X(mo[g.sioL[c]], px + pw * .5f + (c - 1.5f) * 34, q + 34, .75f, .75f); }
            if (!men.hima && !men.reo) return; float ik = g.iki / Shoubu.IKI; float gx = bS.x, gy = (tate ? bS.y - 11 : bS.y - 13), gw = tate ? E.VW - 20 : bS.w; E.Hako(gx, gy, gw, 8, E.C(0x0b0a24)); E.Hako(gx + 1, gy + 1, gw - 2, 6, E.C(0x183264)); float ww = M.Floor((gw - 2) * ik); E.Hako(gx + 1, gy + 1, ww, 6, E.C(ik >= 1 ? 0xffd243 : 0x3a9ce4)); E.Hako(gx + 1, gy + 1, ww, 2, E.C(ik >= 1 ? 0xfffbd0 : 0xa4e0f8)); if (!tate) E.Moji(12, gx, gy - 15, "ふたりの 息", E.C(0xd4e8f6), 9999, 0, E.C(0x05060f));
            Waza(bS, men.hima, "撮影", "cam", "key_Q", 0xffe97c); Waza(bK, men.reo, "結界", "ken", "key_E", 0x9ad8ff);
        }
        void Waza(Bt b, bool aru, string na, string ic, string ky, int iro) { if (!aru) return; bool on = g.Tukaeru; E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), b.x, b.y, b.w, b.h, 9, E.C(on ? 0xffffff : 0x8890a8), on && kiT < .3f ? (int)(200 * (1 - kiT / .3f)) : 0); E.D(E.Get("ic_" + ic), b.x + 20, b.y + b.h * .5f - 1, E.C(0xffffff, on ? 1 : .55f)); E.Futo(b.x + 34, b.y + M.Floor((b.h - 21) * .5f), na, 0xffffff, on ? iro : 0x8a9ab8, 0x0c1a44); if (!app.yubi) E.D(E.Get(ky), b.x + b.w - 18, b.y + b.h * .5f - 1, E.C(0xffffff, on ? 1 : .55f)); }

        void ObiKaku()
        {
            float k = obiT < .16f ? M.Out(obiT / .16f) : obiT > .62f ? 1 - M.In((obiT - .62f) / .18f) : 1, hh = M.Floor(103 * k), y = M.Floor((tate ? E.VH * .40f : E.VH * .5f - 18) - hh * .5f), sl = (1 - M.Out(obiT / .3f)) * 120 + obiT * 14; if (hh < 2) return; E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .45f * k)); E.Hako(0, y - 3, E.VW, hh + 6, E.C(0x0b0a24)); E.Hako(0, y - 2, E.VW, 1, E.C(obiL ? 0x8fd4ff : 0xffb4c8)); E.Hako(0, y + hh + 1, E.VW, 1, E.C(obiL ? 0x8fd4ff : 0xffb4c8)); E.Hako(0, y, E.VW, hh, E.C(obiL ? 0x142a6a : 0x4a1838));
            for (int i = 0; i < 16; i++) { float q = M.Fr(i * .377f + obiT * (1.6f + i % 4 * .5f)), yy = y + (i * 41 % 101) * k; E.Hako((obiL ? q : 1 - q) * (E.VW + 120) - 100, M.Floor(yy), 60 + i % 3 * 30, 1, E.C(obiL ? 0x8fd4ff : 0xffc8d8, .4f)); } var s = E.Get(obiL ? "obi_l" : "obi_h"); float px = tate ? (E.VW - 260) * .5f : obiL ? cx - 10 : cx - 250; px += obiL ? sl : -sl; E.Cut(E.fg, s, 0, M.Floor((103 - hh) * .5f), 260, hh, px, y); var kj = E.Get(obiL ? "k_kekkai" : "k_satuei"); E.D(kj, tate ? cx + (obiL ? -80 : 80) : obiL ? cx - 110 - sl * .4f : cx + 110 + sl * .4f, y + hh * .5f + (tate ? 34 * k : 0), E.C(0xffffff, M.C1(k * 1.4f - .2f)));
        }
        void KoeKaku()
        {
            if (koe == null) return; float T = koe.StartsWith("k_kati") ? 2.3f : koe == "k_saigo" ? 2.2f : 1.05f; if (koeT > T) return; float k = M.C1(koeT / .2f), z = M.Lerp(1.9f, 1, M.Back(k, 1.5f)), a = koeT > T - .2f ? (T - koeT) / .2f : M.C1(k * 2), y = tate ? Math.Max(112, py - 250) : 120; if (char.IsDigit(koe[0])) { E.Kazu("dA", cx + sp * 2 + 6, Y(6), koe, 0, E.C(0xffffff, a), 0, z); E.Futo(cx + sp * 2 + 6 + koe.Length * 11, Y(6) + 2, "連続", 0xffffff, 0xffe97c, 0x0c1a44, a); return; }
            var s = E.Get(koe); if (koe.StartsWith("k_kati")) y = E.VH * .4f; if (z == 1 && a >= 1) E.D(s, cx, y, E.SIRO, 0, koeT < .5f ? (int)((.5f - koeT) * 400) : 0); else E.X(s, cx, y, z, z, 0, E.C(0xffffff, a));
        }
        void HajimeKaku()
        {
            if (nidome) return; float k = M.Out(M.C1(dT / .3f)), a = dT > 1.7f ? (1.9f - dT) / .2f : 1, w = tate ? E.VW - 20 : 380, y = (tate ? E.VH * .34f : 186) + (1 - k) * 20; if (a <= .3f) return; string s = tate ? Moji.Oru(12, men.oshie, w - 40) : men.oshie; E.Mado(E.Get("mado_kaiwa"), cx - w * .5f, y, w, tate ? 74 : 58, 11); E.FutoNaka(cx, y + 9, men.asa ? men.na : men.no + "面　" + men.na, 0xffffff, 0xffe97c, 0x0c1a44); foreach (var q in s.Split('\n')) { E.Naka(12, cx, y + 35, q, E.C(0xd4e8f6)); y += 15; }
        }
        void KekkaKaku()
        {
            float k = M.Back(M.C1(dT < 0 ? 1 : dT / .3f), 1.2f), x = KX0, y = KY0 + (1 - k) * 40, c = cx; E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .5f * M.C1(k))); E.Mado(E.Get("mado_ban"), x, y, KW, KH, 11); E.D(E.Get(ksKati ? men.aite == 0 ? "k_kati1" : "k_kati" : men.asa ? "k_asa" : "k_mou"), c, y + 24); float u = dT < 0 ? 9 : dT;
            if (ksKati)
            {
                for (int i = 0; i < 3; i++) { bool on = g.Hosi(i) && u > .45f + i * .22f; float z = on ? M.Lerp(1.8f, 1, M.Back(M.C1((u - .45f - i * .22f) / .2f))) : 1, X1 = c + (i - 1) * 40; if (z == 1) E.D(E.Get(on ? "hosi1" : "hosi0"), X1, y + 62); else E.X(E.Get("hosi1"), X1, y + 62, z, z); }
                for (int i = 0; i < 3; i++) { bool on = g.Hosi(i); E.D(E.Get(on ? "hosis1" : "hosis0"), c - 84, y + 92 + i * 16); E.Moji(12, c - 72, y + 86 + i * 16, g.HosiNa(i), E.C(on ? 0xffe97c : 0x7c98b8)); } E.Moji(12, c - 84, y + 138, g.te + "手　" + (men.aite == 0 ? g.kumi + "組" : "子ガメ " + g.kame + "匹"), E.C(0xd4e8f6)); E.Kazu("dS", c + 92, y + 133, g.ten.ToString(), 1); if (app.sinki) E.Moji(12, c + 40, y + 119, "新記録！", E.C((int)(t * 6) % 2 == 0 ? 0xff9a8a : 0xffe97c));
            }
            else if (men.asa) { E.Kazu("dB", c - 14, y + 62, g.kame.ToString(), .5f); E.Moji(12, c + 20, y + 74, "匹を、海へ", E.C(0xd4e8f6)); E.Naka(12, c, y + 106, app.sinki ? "これまでで、いちばん！" : "最高　" + app.asaHi + "匹", E.C(app.sinki ? 0xffe97c : 0x9ab8da)); }
            else { E.D(E.Get("kao_l_sad"), c - 104, y + 50); E.D(E.Get("kao_h_gentle"), c + 8, y + 50); E.Naka(12, c, y + 140, app.sippai >= 2 && !tasuke ? "「ゆっくり」なら、おちついて 遊べます" : "あと " + g.Nokori + (men.aite == 0 ? "組でした" : "匹でした"), E.C(0xd4e8f6)); }
            tb.Kaku(); er.Kaku(M.C1(u * 3 - 1));
        }
    }
}
