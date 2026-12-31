// 泡の台で遊ぶ場面（2/4 描く）。織り機、台、ねらいの線、糸車とかご、札、結果
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed partial class Dai
    {
        public override void Kaku()
        {
            Narabe(); if (yureT > 0 && app.yure) { float k = yureT / .28f * yure; E.dx = M.Floor(M.Sin(ck * 71) * k + .5f); E.dy = M.Floor(M.Sin(ck * 93) * k * .7f + .5f); }
            bs.Kaku(); bs.Mae(); Hata(); Daiban(); KikaiKaku(); Utidai(); h.Kaku(); SatouHanbun(); ItoKaku(); foreach (var q in tens) if (q.t > 0) TenKaku(q);
            tb.Kaku(); Sinamono(); Fuda(); Hitokoto(); KikaiKotoba(); Kaotukamu(); foreach (var q in yobi) YobiKaku(q); Midasi(); SatouKaku(); E.dx = E.dy = 0;
            if (dan < 4 && !mihonAsobi) { E.Hako(E.VW - 27, 5, 22, 20, E.C(0x05040f, .5f)); E.Hako(E.VW - 26, 4, 20, 22, E.C(0x05040f, .3f)); E.D(E.Get("ic_pause"), E.VW - 16, 15, E.C(0xffffff, .92f)); } if (dan == 7) { E.Moji(12, E.VW - 66, 8, "とばす", E.C(0xcfd4ff, .85f), 9999, 0, E.C(0x05040f, .8f)); E.D(E.Get("ic_next"), E.VW - 16, 15, E.C(0xffffff, .85f)); }
            if (mihonAsobi) { if (((int)(t * 1.6f) & 1) == 0) E.FutoNaka(fx + 154, fy + 166, app.yubi ? "タッチで はじめる" : "クリックで はじめる", 0xffffff, 0xffd25a, 0x3a0f2e); E.Naka(12, fx + 154, fy + 192, "見本の あそび", E.C(0xcfd4ff), E.C(0x0a0614)); }
            if (dan == 4) KekkaKaku(); if (dan == 6) SippaiKaku(); if (yasumi) YasumiKaku();
        }

        /// <summary>はじけた所に出る点。大きい点は、金の大きな数字で、ぽんと跳ねる。上のわくにはかからない</summary>
        void TenKaku(Ten2 q)
        {
            bool dai = q.s.Length >= 4; float a = M.C1((.9f - q.t) * 5), hw = q.s.Length * (dai ? 6 : 4) + 4, x = M.Clamp(q.x, fx + hw, fx + 308 - hw), y = Math.Max(q.y - M.Out(q.t / .9f) * 22, fy + 8); if (dai) E.Kazu("dA", x, y, q.s, .5f, E.C(0xffffff, a), q.t < .1f ? 200 : 0, q.t < .16f ? M.Lerp(1.8f, 1, M.Back(q.t / .16f, 1.3f)) : 1); else E.Kazu("dC", x, y, q.s, .5f, E.C(Iro5.USUI[q.iro], a));
        }

        Sp Nuno(int c) { return nunoS[c] ?? nunoS[1 + c % 5]; }
        void Hata()
        {
            E.D(hataB, lx, ly); E.D(tateS, lx + 22, ly + 104); E.Cut(E.fg, tateS, 0, 0, 104, 70, lx + 22, ly + 34); float ag = oriT * 3; E.D(soB, lx + 17, ly + 44 + ag); E.D(soA, lx + 17, ly + 38 - ag); int n = nuno.Count; float rh = 132f / men.dan;
            for (int i = 0; i < n; i++) { float a = 132 - (i + 1) * rh; bool hikaru = dan == 3 && M.Abs(M.Fr(menT * .9f) * 170 - (132 - a)) < 7; E.Cut(E.fg, Nuno(nuno[i]), 0, a, 104, rh, lx + 22, ly + 104 + a, E.SIRO, 0, i == n - 1 && oriT > .3f ? 160 : hikaru ? 120 : 0); }
            float ue = OsaY(n) - ly, oy = Math.Max(ue - 24, 78) - (1 - M.C1(oriT * 1.6f)) * 5; E.D(osa, lx + 15, ly + oy); E.D(hataF, lx, ly);
        }

        /// <summary>ます目の泡ひとつ。泥のかかる前は、もとの色で見せる</summary>
        int Miru(int r, int c, int v) { if (v == Ban.KURO && some.Count > 0) foreach (var q in some) if (q.m.r == r && q.m.c == c) return q.iro; return v; }
        void Daiban()
        {
            E.D(ji, fx, fy); if (bs.aka > .02f) E.Hako(fx, fy, 308, 252, E.C(0x7a0a18, .26f * bs.aka)); SioObi();
            Sen(); float hs = M.Fr(t * .16f) * 1500 - 260, oy = g.ban.oy - agari;
            for (int r = 0; r < Ban.ROW; r++)
            {
                float ot = oy; if (dan == 0) { float k = M.C1((menT - r * .07f) / .55f); ot -= 300 * (1 - M.Bane(k)); if (k <= 0) continue; } else if (saigoT < 2) { float k = M.C1((saigoT - (8 - r) * .06f) / .8f); ot -= 290 * (1 - M.Back(k, .7f)); if (k <= 0) continue; }
                if (men.kikai && Ban.Y(r) + ot < -12) continue; int n = Ban.Cols(r); float sx = SioX(r);
                for (int c = 0; c < n; c++)
                {
                    int v = g.ban.k[r, c]; if (v == 0) continue; v = Miru(r, c, v); float bx = Ban.X(r, c), X = fx + bx + jx[r, c] + sx, Y = fy + Ban.Y(r) + jy[r, c] + ot; int fl = v == Ban.KANE ? 0 : (int)Math.Max(0, 74 - M.Abs(bx + Ban.Y(r) - hs) * 3.4f); if (v == Ban.SUIJI || v == Ban.SATOU) Y += M.Sin(t * 2.4f + c) * 1.1f;
                    if (sx == 0) E.D(tama[v], X, Y, E.SIRO, 0, fl); else { E.Hasi(tama[v], X, Y, fx, fx + 308); if (sioMv > 0 ? c == 0 : c == n - 1) E.Hasi(tama[v], X + n * 28 * sioMv, Y, fx, fx + 308); }
                }
            }
            if (men.no == 3 && dan == 1 && hajimete) for (int i = 0; i < 2; i++) { float k = M.Fr(t * .9f), X = fx + (i == 0 ? 56 : 252), Y = fy + 24; E.D(E.Get("wa" + Math.Min(5, (int)(k * 6))), X, Y, E.C(0xfff3b0, .9f), 120); }
            foreach (var q in mati) { float k = (q.at - ck) / .07f; bool hikaru = k < 1; float z = hikaru ? 1 + (1 - k) * .22f : 1; var s = tama[Miru(q.m.r, q.m.c, q.iro)]; if (z == 1) E.D(s, GX(q.m), GY(q.m)); else E.X(s, GX(q.m), GY(q.m), z, z, 0, E.SIRO, 0, (int)(230 * (1 - k))); }
            foreach (var q in oti) { if (ck < q.at) { float k = q.at - ck, s = k < .2f ? M.Sin(ck * 90 + q.x) * 1.6f : 0, d = q.dan < 0 ? 0 : SioX(q.dan); if (d == 0) E.D(tama[q.iro], q.x + s, q.y); else E.Hasi(tama[q.iro], q.x + d, q.y, fx, fx + 308); } else E.D(maru[q.iro, (int)q.r & 3], q.x, q.y); }
            foreach (var q in sina) if (ck < q.at) E.D(tama[q.v], q.x, q.y + M.Sin(ck * 60) * 1);
            if (tl >= 0) { for (int i = 3; i >= 1; i--) { float l = tl - i * 13; if (l < 0) continue; float x, y; Basyo(l, out x, out y); E.D(itoS[tamaIro, ((int)(t * 24) + i) & 3], fx + x, fy + y, E.C(0xffffff, .5f - i * .13f), 120); } float a, b; Basyo(tl, out a, out b); E.D(maru[tamaIro, (int)(t * 24) & 3], fx + a, fy + b); }
            // かごがいっぱいになる線：赤い糸の、なみ縫い
            bool abu = dan < 7 && g.ban.Soko() > 200; float ya = fy + 249; for (int i = 0; i < 22; i++) { float x = fx + 4 + i * 14; E.Hako(x, ya, 9, 2, E.C(abu && ((int)(t * 6) & 1) == 0 ? 0xffb09a : 0xc22443)); E.Hako(x, ya + 2, 9, 1, E.C(0x2b0a2a)); }
            if (abu) E.Hako(fx, fy + 200, 308, 48, E.C(0xc22443, .10f + .07f * M.Sin(t * 7)), 90);
            Ogata(); E.D(waku, fx, fy, E.SIRO, 0, yureT > 0 ? (int)(330 * yureT * yure) : 0);
        }

        /// <summary>ねらいの線。糸のなみ縫い。左の目がひらくと、左右さかさまの、うその線。右の目がひらくと、すぐに消える</summary>
        void Sen()
        {
            if (dan != 1 || tl >= 0 || okuri < 1 || yasumi || sioMv != 0 || hazure > 0 || g.matu || saigoT < 1) return; if (mihon == null || M.Abs(mihonA - ang) > .0005f || men.kikai) { mihon = g.Tadoru(ang); mihonA = ang; } bool uso = g.Uso; int iro = g.Te; float naga = g.Kesu ? 92 : tasuke ? 9999 : men.sen, l = -M.Fr(t * 1.9f) * 14, pos = 0; int c = uso ? 0xff5a48 : iro == Ban.KURO ? 0xc9c0ff : Iro5.USUI[iro]; float mx = uso ? 308 : 0, ms = uso ? -1 : 1;
            for (int i = 1; i < mihon.xs.Count; i++)
            {
                float x0 = mihon.xs[i - 1], y0 = mihon.ys[i - 1], ex = mihon.xs[i] - x0, ey = mihon.ys[i] - y0, d = M.Sqrt(ex * ex + ey * ey); if (d < .5f) continue; ex /= d; ey /= d;
                while (l < d) { float a = Math.Max(0, l), b = Math.Min(d, l + 7); if (pos + a > naga) return; if (b > a && pos + a > 44) { float al = tasuke && !g.Kesu ? 1 : M.C1((naga - pos - a) / (g.Kesu ? 40 : 60)); float yr = uso || g.Kesu ? M.Sin(t * 9 + (pos + a) * .07f) * 1.6f : 0; float X0 = fx + mx + ms * (x0 + ex * a) + yr, Y0 = fy + y0 + ey * a, X1 = fx + mx + ms * (x0 + ex * b) + yr, Y1 = fy + y0 + ey * b; E.Sen(E.fg, X0, Y0 + 1, X1, Y1 + 1, 4, E.C(0x05040f, .55f * al)); E.Sen(E.fg, X0, Y0, X1, Y1, 2, E.C(c, al)); } l += 14; } l -= d; pos += d;
            }
            if (mihon.ok && pos <= naga) { float X = fx + mx + ms * Ban.X(mihon.to.r, mihon.to.c), Y = fy + Ban.Y(mihon.to.r) + g.ban.oy; E.D(tama[iro], X, Y, E.C(0xffffff, .34f + .12f * M.Sin(t * 6)), 60); if (iro == Ban.KURO && !uso) for (int i = 0; i < 6; i++) { var q = Ban.Tonari(mihon.to.r, mihon.to.c, i); int v = g.ban[q]; if (v >= 1 && v <= 5) E.D(E.Get("wakko"), GX(q), GY(q), E.C(0xc9c0ff, .45f + .3f * M.Sin(t * 6))); } }
        }

        void Utidai()
        {
            // 糸車と、糸
            var k = kuruma[((int)(waK * 6) % 6 + 6) % 6]; E.Hako(wx - 20, wy + 26, 40, 4, E.C(0x05040f, .4f)); E.Hako(wx - 2, wy, 4, 30, E.C(0x4a1f2e)); E.Hako(wx - 1, wy, 1, 30, E.C(0x9c4f39)); E.D(k, wx, wy); if (dan <= 2) { int c = tl >= 0 ? tamaIro : g.Te; E.Sen(E.fg, wx - 8, wy - 23, px + 8, py - 8, 2, E.C(Iro5.KURA[c])); E.Sen(E.fg, wx - 8, wy - 24, px + 8, py - 9, 1, E.C(Iro5.AKA[c])); }
            int a = (int)M.Floor(ang * 57.2958f / 3 + 26.5f); a = Math.Max(0, Math.Min(52, a)); float hx = M.Sin(ang) * hiki, hy = -M.Cos(ang) * hiki; if ((g.Uso || g.Kesu) && dan == 1) Tubu.Akari(E.fg, px + M.Sin(ang) * 40, py - M.Cos(ang) * 40, 22, E.C(0xffd070, .34f + .2f * M.Sin(t * 8))); E.D(hi[a], px - hx, py - hy);
            // 手の中の玉。泥玉を持つと、いまの玉は、つぼの横でひと休み
            if (men.doro > 0) TuboKaku(); if (dan <= 2 && tl < 0 && (g.nokori > 0 || g.doroTe))
            {
                float dk = M.IO(doroK), qx = px, qy = py; if (kaeT < 1) { float q = M.IO(kaeT); qx = M.Lerp(bx - 12, px, q); qy = M.Lerp(by - 4, py, q) - M.Sin(q * M.PI) * 26; } else if (okuri < 1) { float q = M.IO(okuri); if (doroMae) { qx = M.Lerp(ox + 24, px, q); qy = M.Lerp(oy - 4, py, q) - M.Sin(q * M.PI) * 34; } else { qx = M.Lerp(bx - 12, px, q); qy = M.Lerp(by - 4, py, q) - M.Sin(q * M.PI) * 30; } }
                if (dk > 0) { if (g.nokori > 0) E.D(tama[g.ima], M.Lerp(px, ox + 24, dk), M.Lerp(py, oy - 4, dk) - M.Sin(dk * M.PI) * 26); E.D(tama[Ban.KURO], M.Lerp(ox, px, dk), M.Lerp(oy - 12, py, dk) - M.Sin(dk * M.PI) * 44); } else E.D(tama[g.Te], qx, qy);
            }
            E.D(zabu, px, py);
            // かごの中の、つぎの玉
            E.D(kagoB, bx, by + 6); if (dan <= 2) { int nk = g.nokori - 1; float kg = M.Back(kago); bool ok = okuri < 1 && !doroMae; if (nk >= 2) E.D(tama[g.tugi2], bx + 13, by - 1 + (1 - kg) * 16); if (nk >= 1) { if (kaeT < 1) { float q = M.IO(kaeT); E.D(tama[g.tugi], M.Lerp(px, bx - 12, q), M.Lerp(py, by - 4, q) + M.Sin(q * M.PI) * 12); } else E.D(tama[g.tugi], M.Lerp(bx + 13, bx - 12, ok ? M.IO(okuri) : 1), by - 4); } } E.D(kagoF, bx, by + 6); if (dan == 1 && g.nokori > 1 && g.ki < 3) E.D(E.Get("ic_swap"), bx, by + 21, E.C(0xffffff, .9f));
            // のこり（巻き取り機の面では、撃った数）
            bool su = !men.kikai && g.nokori <= 3; E.D(E.Get("nafuda2"), nx - 39, ny - 3); E.FutoNaka(nx, ny - 1, men.kikai ? "撃った" : "のこり", 0xffffff, su ? 0xffb09a : 0xffe3b0, 0x4a0b26); float zz = su && dan == 1 ? 1 + .10f * M.Abs(M.Sin(t * 5)) : 1; E.Kazu(su ? "dR" : "dB", nx, ny + 20 - (zz - 1) * 14, (men.kikai ? g.tama : Math.Max(0, g.nokori)).ToString(), .5f, E.SIRO, 0, zz);
            string te = null; if (dan == 1 && !mihonAsobi && men.no == 1 && hajimete) te = app.yubi ? "指で ねらって、はなす" : "ねらって、クリック"; else if (dan == 1 && men.no == 8 && !doroTukatta && tl < 0) te = g.doroTe ? "泥玉で、ふれた泡を 黒に 染める" : app.yubi ? "泥つぼを さわると、泥玉" : "泥つぼを クリック（V）で、泥玉"; else if (dan == 1 && g.ki == 4 && saigoT > .9f) te = "まっすぐ、上へ"; if (te == null) return; float w = E.Haba(12, te) + 24, yy = fy + 206 + M.Sin(t * 3); E.Mado(E.Get("mado_kaiwa"), px - w * .5f, yy, w, 24, 8); E.Naka(12, px, yy + 5, te, E.C(0xfff6de));
        }

        void ItoKaku()
        {
            foreach (var q in ito)
            {
                float k = (ck - q.at) / q.dur; if (k <= 0) continue; float kk = M.IO(k); float x0 = 0, y0 = 0; int N = 15; for (int i = 0; i <= N; i++) { float s = kk - (N - i) * .017f; if (s < 0) { continue; } float x, y; Itoten(q, s, out x, out y); x += M.Sin(s * 30 + q.at * 9) * 4 * (1 - s); if (x0 != 0) { float a = i / (float)N; E.Sen(E.fg, x0, y0 + 1, x, y + 1, 3, E.C(Iro5.KURA[q.iro], a)); E.Sen(E.fg, x0, y0, x, y, 2, E.C((i & 1) == 0 ? Iro5.AKA[q.iro] : Iro5.USUI[q.iro], a)); } x0 = x; y0 = y; }
                E.D(itoS[q.iro, (int)(t * 20) & 3], x0, y0, E.SIRO, 0, 40); Tubu.Akari(E.hikari, x0, y0, 34, E.C(Iro5.NAKA[q.iro], .5f));
            }
        }
        void Sinamono()
        {
            foreach (var q in sina)
            {
                float k = (ck - q.at) / .9f; if (k < 0) continue; bool kai = q.v == Ban.SUIJI; int mi = Math.Max(0, q.saki) * 4; float x1 = kai ? sx + sw - 16 : bs.me.Count > mi ? bs.MeX(mi) : 60, y1 = kai ? sy + 44 : bs.me.Count > mi ? bs.MeY(mi) : 100, a = M.C1(k / .35f), b = q.matu ? 0 : M.IO((k - .4f) / .6f), x = q.x, y = q.y - M.Back(a) * 22; if (q.matu) { float c = M.IO((k - .25f) / .4f); x = M.Lerp(x, fx + 154, c); y = M.Lerp(y, fy + 58 + M.Sin(t * 3) * 2, c); }
                x = M.Lerp(x, x1, b); y = M.Lerp(y, y1, b) - M.Sin(b * M.PI) * 30; Tubu.Akari(E.fg, x, y, 30, E.C(0xffe27a, .5f)); E.D(E.Get(kai ? "suiji1" : "satou"), x, y); if (M.R() < dt0 * 40) tb.Kirari(x, y, E.C(0xfff3b0), 8, 10);
            }
        }

        // ---- 札 ----
        bool Sikake { get { return men.me > 0 || men.sio != null || men.kikai; } } float FudaH { get { return Sikake ? 76 : 60; } }
        void Fuda()
        {
            float hh = FudaH; uint fu = E.C(0x170b1c); E.Hako(sx + 16, sy - 8, 2, 10, E.C(0xc49a5c)); E.Hako(sx + sw - 18, sy - 8, 2, 10, E.C(0xc49a5c)); E.Mado(E.Get("mado_fuda"), sx, sy, sw, hh, 8); string no = men.no + "面"; E.Moji(12, sx + 9, sy + 7, no, E.C(yofuke ? 0xc8a8ff : 0xffe27a), 9999, 0, fu); E.Futo(sx + 14 + E.Haba(12, no), sy + 4, men.na, 0xffffff, yofuke ? 0xa890ff : 0xffc25a, 0x3a1410, 1, 0); if (yofuke) E.D(E.Get("tsukis1"), sx + sw - 5, sy + 4);
            // 織る段：細い布の帯で見せる
            float bw = sw - 20 - 58; E.Moji(12, sx + 10, sy + 25, "布", E.C(0xfff2c4), 9999, 0, fu); E.Hako(sx + 25, sy + 26, bw + 2, 10, E.C(0x0a0614)); int n = nuno.Count; for (int i = 0; i < n; i++) { float x0 = M.Floor(bw * i / men.dan), x1 = M.Floor(bw * (i + 1) / men.dan); if (x1 <= x0) continue; E.Hako(sx + 26 + x0, sy + 27, x1 - x0, 8, E.C(Iro5.NAKA[nuno[i]])); E.Hako(sx + 26 + x0, sy + 27, x1 - x0, 2, E.C(Iro5.AKA[nuno[i]])); } E.Moji(12, sx + sw - 46, sy + 25, n + "/" + men.dan, E.C(n >= men.dan ? 0xffe27a : 0xfff6de), 9999, 0, fu);
            E.Kazu("dS", sx + 9, sy + 38, ((int)tenV).ToString("000000"), 0, E.SIRO, g.ten - tenV > 1 ? 90 : 0); E.D(E.Get(kiT < 90 && g.suiji && !Hakobi ? "suijis1" : "suijis0"), sx + sw - 16, sy + 47, E.SIRO, 0, g.suiji && kiT < .4f ? (int)(255 * (1 - kiT / .4f)) : 0);
            if (!Sikake) return; float y = sy + 58, x = sx + 10, w = sw - 20, h2 = w * .5f + 2; if (men.kikai) { bool ab = g.ki == 2 && ((int)(t * 4) & 1) == 0; E.Moji(12, x, y, "巻き戻された", E.C(ab ? 0xff8347 : 0xe8c9b0), 9999, 0, fu); string s = g.maita + "段"; E.Moji(12, x + w - E.Haba(12, s), y, s, E.C(g.maita > men.hosiTama ? 0xb0a0b0 : 0xffe27a), 9999, 0, fu); return; }
            if (men.me == 1 && men.sio == null) MeFuda(0, x, y, w, null); else if (men.me == 2) { MeFuda(0, x, y, h2 - 4, "左"); MeFuda(1, x + h2, y, h2 - 4, "右"); } else { if (men.me == 1) MeFuda(0, x, y, h2 - 4, "目"); SioFuda(men.me == 1 ? x + h2 : x, y, men.me == 1 ? h2 - 4 : w, men.me == 1); }
        }
        bool Hakobi { get { foreach (var q in sina) if (q.v == Ban.SUIJI) return true; return false; } }
        /// <summary>赤い目の札。na = 短い名前（null なら、ことばで見せる広い札）</summary>
        void MeFuda(int i, float x, float y, float w, string na)
        {
            bool on = g.meA[i], neru = g.neru[i] > 0; uint fu = E.C(0x170b1c); string s = na ?? (neru ? "おとなしい" : on ? "うその 線" : "ひらくまで"); E.Moji(12, x, y, s, E.C(on ? 0xff8347 : neru ? 0xb6f08a : 0xe8c9b0), 9999, 0, fu); if (neru) { if (na != null) E.D(E.Get("me_niko"), x + w - 20, y + 6, E.C(0xffffff, .9f)); return; }
            int m = on ? Shoubu.AKI : Shoubu.TOJI; float d = na == null ? 15 : 14; for (int j = 0; j < m; j++) { bool a = on ? j < m - g.meK[i] : j < g.meK[i]; E.D(E.Get(a ? "mekazu1" : "mekazu0"), x + w - 8 - (m - 1 - j) * d + (na == null ? 6 : 0), y + 6); }
        }
        /// <summary>潮の札。あと何発で、どちらへ動くか</summary>
        void SioFuda(float x, float y, float w, bool semai)
        {
            int m = g.SioMuki; bool su = g.sioN == 1; uint c = E.C(su && ((int)(t * 5) & 1) == 0 ? 0xffffff : 0x9fe0ff); E.Moji(12, x, y, semai ? "潮 " + g.sioN : "潮まで あと " + g.sioN, c, 9999, 0, E.C(0x170b1c)); for (int j = 0; j < 2; j++) { float k = M.Fr(t * 1.4f) * 4 * m; E.D(E.Get("yajiri"), x + w - 14 + j * 8 + k - 2, y + 6, c, 0, 0, m < 0); }
        }

        /// <summary>面のはじめの見出し。何をする面かを、一行で</summary>
        void Midasi()
        {
            if (dan != 0 || !midasi || mihonAsobi || menT < .3f) return; float a = M.Back((menT - .3f) / .28f, 1.1f) * (1 - M.In((menT - 2.42f) / .2f)); if (a <= .02f) return; string s = Moji.Oru(12, men.kotoba, 264); int gyo = 1; foreach (var c in s) if (c == '\n') gyo++; float hh = Math.Max(22, (56 + gyo * 15) * a), x = fx + 6, y = fy + 128 - hh * .5f; E.Mado(E.Get("mado_ban"), x, y, 296, hh, 11); if (a < .9f) return; y = fy + 128 - (56 + gyo * 15) * .5f;
            E.FutoNaka(fx + 154, y + 13, (yofuke ? "夜ふけ " : "") + men.no + "面　" + men.na, 0xffffff, yofuke ? 0xb09aff : 0xffc25a, 0x3a0f2e); E.Hako(fx + 40, y + 37, 228, 1, E.C(0x3a4390)); string[] g2 = s.Split('\n'); for (int i = 0; i < g2.Length; i++) E.Naka(12, fx + 154, y + 43 + i * 15, g2[i], E.C(0xfff6de), E.C(0x0a0614));
        }

        void Hitokoto()
        {
            if (iu == null || iuT > iuL + .2f || dan == 6 || dan == 4) return; int n = (int)(iuT * 34); int gyo = 1; foreach (var c in iu) if (c == '\n') gyo++; float hh = gyo * 15 + 15, w = Math.Min(iw, E.Haba(12, iu) + 22), a = M.C1((iuL + .2f - iuT) * 6), y = !tate && men.doro > 0 ? Math.Min(iy, E.VH - 44 - hh) : iy, o = (1 - M.Back(iuT * 6)) * 6; if (a <= 0) return; uint si = E.A(E.SIRO, a);
            E.Mado(E.Get("mado_fuki"), ix, y + o, w, hh, 8, si); if (!tate) Sippo(ix, y + o + 9, a);
            E.Moji(12, ix + 11, y + o + 7, iu, E.C(0x2c1326, a), n, 15);
        }
        /// <summary>ふきだしの、しっぽ（左へ）</summary>
        static void Sippo(float x, float y, float a) { for (int i = 0; i < 9; i++) { float X = x - i, Y = y - i * .5f; E.Hako(X, Y, 1, 9 - i, E.C(0xfff6de, a)); E.Hako(X, Y - 1, 1, 1, E.C(0x0a0614, a)); E.Hako(X, Y + 9 - i, 1, 1, E.C(0x0a0614, a)); } }

        /// <summary>顔の割りこみ</summary>
        void Kaotukamu()
        {
            if (kao == null || dan != 7 && kaoT > 1.7f || dan == 4 || dan == 6) return; float a = M.Back(kaoT / .22f, 1.4f), b = dan == 7 ? 0 : M.In((kaoT - 1.45f) / .25f), de = 1 - a + b, ue = sy + FudaH + 3, x = sx + 4, y = Math.Max(ue, h.y - 247);
            // ほのかの頭の上が空いていない縦の画面では、ほのかの横にならべて、上から出す
            if (tate && ue + 110 > h.y - 124) { x = h.x + 34; y = ue - (ue + 110) * de; } else x -= 150 * de; E.Mado(E.Get("mado_kaiwa"), x, y, 106, 106, 9);
            // うしろに走る糸
            int c = Iro5.NAKA[Math.Max(1, tamaIro)]; for (int i = 0; i < 12; i++) { float q = M.Fr(i * .371f + kaoT * (1.6f + (i % 3) * .5f)), yy = y + 6 + i * 8; E.Hako(x + 6 + (1 - q) * 68, yy, 26, (i & 1) + 2, E.C(c, .55f)); } E.D(E.Get("kao_" + kao), x + 5, y + 5, E.SIRO, 0, kaoT < .1f ? (int)(200 * (1 - kaoT / .1f)) : 0);
        }

        void YobiKaku(Yobi q)
        {
            float k = ck - q.at; if (k < 0) return; float z = k < .3f ? M.Lerp(2.1f, 1, M.Back(k / .3f, 1.2f)) : 1, a = M.C1((q.life - k) * 6), y = q.y - (k > q.life - .25f ? (k - q.life + .25f) * 60 : 0); E.X(q.s, q.x, y, z, z, 0, E.C(0xffffff, a * M.C1(k * 9)), 0, k < .16f ? (int)(255 * (1 - k / .16f)) : 0);
            if (q.n != null && k > .12f) E.Kazu(q.set, q.x, y + 24, q.n, .5f, E.C(0xffffff, a), k < .3f ? 120 : 0, 1);
        }

        // ---- 結果 ----
        void Kekkaban(out float x, out float y, out float w, out float hh) { w = Math.Min(tate ? 344 : 440, E.VW - 12); hh = tate ? 392 : 236; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f); }
        void KekkaKaku()
        {
            E.Hako(0, 0, E.VW, E.VH, E.C(0x05040f, .55f * M.C1(menT * 4))); float x, y, w, hh; Kekkaban(out x, out y, out w, out hh); y += (1 - M.Back(menT / .35f, 1.2f)) * 40; E.Mado(E.Get("mado_ban"), x, y, w, hh, 11);
            // 織りあがった布。ほどいた順の色なので、遊ぶたびに、ちがう布になる
            float cx = tate ? x + w * .5f - 52 : x + 24, cy = y + (tate ? 44 : 40); E.Hako(cx - 6, cy - 8, 116, 5, E.C(0x2c1326)); E.Hako(cx - 6, cy - 8, 116, 2, E.C(0xe6a65c)); float rh = 132f / men.dan; for (int i = 0; i < nuno.Count; i++) { float a = 132 - (i + 1) * rh; float yy = M.Floor(M.Sin(t * 1.6f + a * .03f) * 1.4f * (a / 132) + .5f); E.Cut(E.fg, Nuno(nuno[i]), 0, a, 104, rh, cx + yy, cy + a - 2, E.SIRO); } for (int i = 0; i < 26; i++) { float yy = M.Floor(M.Sin(t * 1.6f + 4) * 1.4f + .5f); E.Hako(cx + 1 + i * 4 + yy, cy + 130, 1, 5 + (i * 7 % 3), E.C(Iro5.AKA[nuno[0]])); }
            float tx = tate ? x + 26 : x + 152, ty = tate ? y + 192 : y + 40; E.FutoNaka(tate ? x + w * .5f : x + 152 + (w - 176) * .5f, y + 13, (yofuke ? "夜ふけ " : "") + men.no + "面　" + men.na, 0xffffff, yofuke ? 0xb09aff : 0xffc25a, 0x3a0f2e);
            for (int i = 0; i < 3; i++) { float k = (menT - .5f - i * .32f) / .3f, yy = ty + i * 29; E.D(E.Get("hosi0"), tx + 12, yy + 10); if (k > 0 && g.Hosi(i)) { float z = M.Lerp(2.4f, 1, M.Back(k, 1.6f)); E.X(E.Get("hosi1"), tx + 12, yy + 10, z, z, 0, E.C(0xffffff, M.C1(k * 3)), 0, k < 1.4f ? (int)(200 * M.C1(1.4f - k)) : 0); } E.Moji(12, tx + 32, yy + 4, g.HosiJi(i), E.C(k > 0 ? 0xfff6de : 0x7f86b8)); }
            float qy = ty + 90; E.D(E.Get(g.suiji ? "suiji1" : "suiji0"), tx + 12, qy + 8); E.Moji(12, tx + 32, qy + 2, g.suiji ? "スイジガイを 見つけた" : "スイジガイは、まだ この面に", E.C(g.suiji ? 0xffe27a : 0x7f86b8));
            float gy = qy + (tate ? 30 : 24), gr = x + w - 22; E.Hako(tx, gy - 3, gr - tx, 1, E.C(0x3a4390)); E.Moji(12, tx + 2, gy + 6, "とくてん", E.C(0xff8f6a), 9999, 0, E.C(0x0a0614)); float kz = M.C1((menT - .3f) / 1.1f); E.Kazu("dB", gr, gy + 1, ((int)(g.ten * kz)).ToString(), 1, E.SIRO, kz < 1 ? 60 : menT < 1.55f ? 200 : 0); if (app.sinki && menT > 1.5f && ((int)(menT * 3) & 3) != 3) E.Moji(12, tx + 56, gy + 6, "いちばん！", E.C(0xffe27a), 9999, 0, E.C(0x5c0f38)); er.Kaku(M.C1((menT - .3f) * 5));
            // 三つの星と貝がそろうと、花まるのワッペンを、布に縫いつける
            if (Hanamaru) { float k = (menT - HANA_T) / .26f; if (k > 0) { float z = M.Lerp(2.6f, 1, M.Back(k, 1.5f)), hx = cx + 84, hy = cy + 104; Tubu.Akari(E.fg, hx, hy, 46, E.C(0xffd070, .5f * M.C1(2 - k))); if (k >= 1) E.D(E.Get("hanamaru"), hx, hy, E.SIRO, 0, k < 1.7f ? (int)(220 * (1.7f - k)) : 0); else E.X(E.Get("hanamaru"), hx, hy, z, z, (1 - k) * .5f, E.C(0xffffff, M.C1(k * 3)), 0, 120); if (k >= 1 && k < 3.4f) { float q = (k - 1) / 2.4f; for (int i = 0; i < 10; i++) { float a = i * .628f + .3f, r = 27 + M.Out(q) * 24; E.D(E.Get("kira" + Math.Min(4, (int)(q * 5))), hx + M.Cos(a) * r, hy + M.Sin(a) * r, E.C((i & 1) == 0 ? 0xfff3b0 : 0xffb0a0, 1 - q * .4f), 200); } } } }
        }
        const float HANA_T = 1.75f; bool Hanamaru { get { return g.suiji && g.Hosi(0) && g.Hosi(1) && g.Hosi(2); } }
        void SippaiKaku()
        {
            E.Hako(0, 0, E.VW, E.VH, E.C(0x05040f, .5f * M.C1(menT * 4))); bool te3 = false; foreach (var q in er.b) te3 |= q.id == "tasuke"; float w = 250, hh = 143 + er.b.Count * 33 + (te3 ? 18 : 0), x = fx + 154 - w * .5f, y = fy + 26; E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.D(E.Get("kao_worry"), x + 9, y + 5); E.Hako(x + 9, y + 101, w - 18, 1, E.C(0x7f8cff, .55f)); E.Hako(x + 9, y + 102, w - 18, 1, E.C(0x05040f, .5f)); E.Moji(16, x + 112, y + 18, kekka.Replace("、", "、\n"), E.C(0xfff6de), 9999, 22, E.C(0x0a0614)); E.Moji(12, x + 112, y + 70, "織れた段　" + nuno.Count + "/" + men.dan, E.C(0xffe27a));
            string s = Moji.Oru(12, satosi, w - 24); var l = s.Split('\n'); for (int i = 0; i < l.Length; i++) E.Naka(12, x + w * .5f, y + 105 + i * 14, l[i], E.C(0xb8e8ff)); if (te3) E.Naka(12, x + w * .5f, y + hh - 24, men.kikai ? "てつだい＝ 線が のびて、機械が ゆっくり" : "てつだい＝ 線が のびて、玉が ＋3", E.C(0xb8b4e0)); er.Kaku();
        }
    }
}
