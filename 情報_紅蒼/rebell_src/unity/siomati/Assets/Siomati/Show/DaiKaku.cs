// 遊ぶ画面の、描く方
using System;
using System.Collections.Generic;

namespace Siomati
{
    public sealed partial class Dai
    {
        // 絵の早見（大きさ 20 と 28 の 2 組）
        sealed class Kumi { public Sp[,] t = new Sp[3, 5], g = new Sp[3, 4], s = new Sp[4, 4]; public Sp siro; public Sp[] uzu, uki; public Kumi(int n) { for (int i = 0; i < 3; i++) { for (int k = 0; k < 5; k++) t[i, k] = E.Get("t" + n + "_" + i + "_" + k); for (int f = 0; f < 4; f++) g[i, f] = E.Get("g" + n + "_" + i + "_" + f); } for (int k = 0; k < 4; k++) for (int i = 0; i < 4; i++) s[k, i] = E.Get("s" + n + "_" + k + "_" + i); siro = E.Get("siro" + n); uzu = E.Retu("uzu" + n + "_", 4); uki = E.Retu("uki" + n + "_", 4); } }
        static Kumi k20, k28; Kumi Kg { get { return c == 28 ? k28 ?? (k28 = new Kumi(28)) : k20 ?? (k20 = new Kumi(20)); } } Masu[,] hajimeM; int hajimeNami = -1; float[,] ikT = new float[Ban.W, Ban.H];
        static int Muki(Masu a) { if (a.tomo == null) return 0; int dx = a.tomo.x - a.x, dy = a.tomo.y - a.y; return dx > 0 ? 1 : dy > 0 ? 2 : dx < 0 ? 3 : 4; }

        public override void Kaku()
        {
            umi.Kaku(sui); bool noseru = dan != D.Owari || kati; float mx = sx; bool deteru = mnT < Ban.MANTA;
            umi.Noru(E.bg, sx, sy, teT < .5f); BanKaku(); if (deteru) { float k = mnT / Ban.MANTA, X = M.Lerp(-110, E.VW + 110, M.IO(k) * .5f + k * .5f), Y = GY(mnY + .5f); Tubu.Akari(E.fg, X - 30, Y, 90, E.C(0x40c0f0, .35f)); umi.Oyogu(E.fg, X, Y, false); for (int i = 0; i < 2; i++) tb.Kirari(X - 60 + M.R(-30, 30), Y + M.R(-12, 12), E.C(0x9cf8ff), 3, 14); }
            foreach (var h in hk) { float k = M.C1(h.t / h.tome), q = M.IO(k); for (int i = 0; i < 6; i++) { float z = M.C1(q - i * .035f), X = M.Lerp(h.x0, h.x1, z) + M.Sin(z * M.PI) * 26 * (h.x1 > h.x0 ? -1 : 1), Y = M.Lerp(h.y0, h.y1, z) - M.Sin(z * M.PI) * 16; E.D(E.Get(i == 0 ? "hikari8" : "kira" + Math.Min(4, i)), X, Y, E.C(IRO[h.iro], 1 - i * .15f), 255); } }
            tb.Kaku(); Yoko_(); foreach (var b in tob) { float k = b.t, y = b.y - 10 - M.Out(k * 1.4f) * 18, al = M.C1((1 - k) * 4); E.FutoNaka(M.Clamp(b.x, 40, E.VW - 40), y, b.s, 0xffffff, b.k == 0 ? 0xffe97c : 0xa4f4e4, b.k == 0 ? 0x4a2414 : 0x0c3a5a, al); }
            if (renT < 1.1f && renN >= 2) { float k = M.Back(M.C1(renT / .22f)) * (1 - M.In((renT - .8f) / .3f)); if (k > 0) E.X(E.Get("k_r" + Math.Min(9, renN)), cx, by + c * 5, k, k); }
            if (sioT < 1.0f && dan == D.Asobu) { float k = M.C1(sioT / .15f) * M.C1((1 - sioT) / .25f); E.D(E.Get("k_sio"), cx, by + c * 2.4f, E.C(0xffffff, k)); } Fukidasi(); if (fure || app.yubi) Botans();
            if (dan == D.Hajime) HajimeKaku(); if (dan == D.Asobu && dT < .9f) { float k = M.Back(M.C1(dT / .25f)) * (1 - M.In((dT - .6f) / .3f)); if (k > 0) E.X(E.Get("k_hajime"), cx, E.VH * .46f, k, k); } if (dan == D.Owari) { float k = M.Back(M.C1((dT - .3f) / .3f)); if (!kati) E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .45f * M.C1(dT * 2))); if (dT > .3f) { var s = E.Get(kati ? "k_kati" : "k_make"); k *= Math.Min(1, (E.VW - 10) / s.w); E.X(s, cx, E.VH * .44f, k, k); } } if (dan == D.Kekka) KekkaKaku();
            if (dan == D.Yasumi) { E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .72f)); E.FutoNaka(cx, E.VH * .5f - er.b.Count * 16 - 18, "ひとやすみ", 0xffffff, 0xa4f4e4, 0x0c2450); er.Kaku(); } if (mihonAsobi) E.Naka(12, cx, E.VH - (tate ? 40 : 14), "ふれると、題の画面へ", E.C(0xffffff, .6f + .3f * M.Sin(t * 3)), E.C(0x0a1030));
        }
        void Maru(Masu a, float x, float y, int flash = 0, float al = 1) { var K = Kg; E.D(E.fg, a.k == 1 ? K.t[a.iro, Muki(a)] : K.siro, x, y, E.C(0xffffff, al), 0, flash); }
        void BanKaku()
        {
            var K = Kg; float w = c * 8, h = c * 16; E.Hako(E.fg, bx, by, w, h, E.C(0x050c26, .74f)); for (int x = 0; x < 8; x++) if (x % 2 == 0) E.Hako(E.fg, bx + x * c, by, c, h, E.C(0x6cb4e8, .035f));
            if (hajimeNami != nami || hajimeM == null) { hajimeNami = nami; hajimeM = new Masu[Ban.W, Ban.H]; Array.Clear(ikT, 0, ikT.Length); foreach (var a in m.m) if (a != null && a.k == 2) hajimeM[a.x, a.y] = a; }
            // 底のサンゴ。影が消えたますから、色が返る
            for (int x = 0; x < 8; x++) for (int y = 0; y < 16; y++) { var a = hajimeM[x, y]; if (a == null) continue; bool iru = m.m[x, y] == a; if (!iru && ikT[x, y] < 1) ikT[x, y] = Math.Min(1, ikT[x, y] + .025f); int kk = (x * 3 + y * 5) % 4; float g = ikT[x, y]; if (g < 1) E.D(E.fg, K.s[kk, 0], GX(x), GY(y), E.C(0xffffff, (iru ? .24f : .55f) * (1 - g))); if (g > 0) { E.D(E.fg, K.s[kk, a.iro + 1], GX(x), GY(y), E.C(0xffffff, .62f * g)); if (M.Sin(t * 1.3f + x * 2 + y) > .96f) Tubu.Akari(E.fg, GX(x + .5f), GY(y + .6f), c * .6f, E.C(IRO2[a.iro], .18f)); } }
            // 潮の流れ（動く時と、つぎに動く向き）
            if (men.sio > 0) { float v = sioT < .9f ? 1 : m.SioNokori <= 1 ? .55f : .18f; int mk = sioT < .9f ? -m.sioMuki : m.sioMuki; for (int i = 0; i < 18; i++) { float q = M.Fr(i * .371f + t * (sioT < .9f ? 1.5f : .16f) * (1 + i % 3 * .3f)), L = 14 + i % 4 * 8 + (sioT < .9f ? 22 : 0), X = mk > 0 ? q * (w + L) - L : w - q * (w + L), Y = (i * 53 % 320) / 320f * h; float x0 = Math.Max(0, X), x1 = Math.Min(w, X + L); if (x1 > x0) E.Hako(E.fg, M.Floor(bx + x0), M.Floor(by + Y), M.Floor(x1 - x0), 1, E.C(0x9cf0ff, v * .7f)); } }
            foreach (var a in m.m) if (a != null && a.k == 4) { int hi = m.hp <= 0 ? 3 : Math.Min(3, 3 - (int)Math.Ceiling(m.hp * 3f / men.nusi)); float sh = fuT < .3f ? M.Sin(fuT * 70) * 2 : 0; E.D(E.fg, K.uki[hi], cx + sh, GY(16) + 1, E.SIRO, 0, fuT < .1f ? 180 : 0); if (m.hp > 0) Tubu.Akari(E.fg, cx, GY(15), c * (1.2f + .15f * M.Sin(t * 3)), E.C(0xc02888, .32f)); break; }
            // 落ちる所の影
            if (m.aru && m.dan == Dan.Oti && dan == D.Asobu) { int yy = m.Soko(); if (yy > m.py) for (int i = 0; i < 2; i++) { int x = m.px + (i == 0 ? 0 : Ban.DX[m.muki]), y = yy + (i == 0 ? 0 : Ban.DY[m.muki]); if (y < 0) continue; int q = IRO[i == 0 ? m.ia : m.ib]; E.Hako(E.fg, GX(x) + 2, GY(y) + 2, c - 4, 1, E.C(q, .6f)); E.Hako(E.fg, GX(x) + 2, GY(y) + c - 3, c - 4, 1, E.C(q, .6f)); E.Hako(E.fg, GX(x) + 2, GY(y) + 2, 1, c - 4, E.C(q, .6f)); E.Hako(E.fg, GX(x) + c - 3, GY(y) + 2, 1, c - 4, E.C(q, .6f)); } if (m.MantaOk) E.Hako(E.fg, bx, GY(m.MantaDan), w, c, E.C(0x58d8ff, .10f + .05f * M.Sin(t * 5))); }
            bool kieru = m.dan == Dan.Kie; foreach (var a in m.m)
            {
                if (a == null || a.k == 4) continue; float x = GX(a.x + a.fx), y = GY(a.y + a.fy); bool ki = kieru && m.kie.Contains(a); int fl = ki ? (m.dt_ < .2f && ((int)(m.dt_ * 20) & 1) == 0 ? 220 : 90) : a.t < .12f ? 120 : 0; float al = ki ? M.C1((Ban.KIE - m.dt_) / .14f) : 1;
                if (a.k == 2) { int f = (int)(t * 3.2f + (a.x * 7 + a.y * 3) * .37f) & 3; float it = a.t < .4f ? M.Out(a.t / .4f) : 1; if (it < 1) E.X(E.fg, K.g[a.iro, f], x + c * .5f * (1 - it), y + c * .5f * (1 - it), it, it); else E.D(E.fg, K.g[a.iro, f], x, y, E.C(0xffffff, al), 0, fl); } else Maru(a, x, y, fl, al);
                if (a.nerai) E.D(E.fg, K.uzu[(int)(t * 9) & 3], x, y, E.C(0xffffff, .7f + .3f * M.Sin(t * 8)));
            }
            if (men.sio > 0 && m.SioNokori == 1 && m.dan == Dan.Oti) foreach (var a in m.Nagareru(m.sioMuki)) { float x = GX(a.x + .5f + m.sioMuki * .36f), y = GY(a.y + .5f); E.Hako(E.fg, x - 1, y - 2, 2, 5, E.C(0xc4fbff, .5f + .4f * M.Sin(t * 7))); E.Hako(E.fg, x + (m.sioMuki > 0 ? 1 : -2), y - 1, 1, 3, E.C(0xc4fbff, .5f + .4f * M.Sin(t * 7))); }
            if ((m.dan == Dan.Oti || m.dan == Dan.Manta || m.dan == Dan.Ma) && m.aru) { float oy = m.dan == Dan.Oti && m.Hairu(m.px, m.py + 1, m.muki) ? M.C1(m.oti) * c : 0; oy = M.Floor(oy / 4) * 4; for (int i = 0; i < 2; i++) { int x = m.px + (i == 0 ? 0 : Ban.DX[m.muki]), y = m.py + (i == 0 ? 0 : Ban.DY[m.muki]), mk = (i == 0 ? m.muki : (m.muki + 2) % 4) + 1; E.D(E.fg, K.t[i == 0 ? m.ia : m.ib, mk], GX(x), GY(y) + oy, E.SIRO, 0, m.tome > 0 ? (int)(70 * m.tome / .45f) : 0); } }
            E.Mado(E.Get("waku"), bx - 12, by - 12, w + 24, h + 24, 12);
        }
        /// <summary>左右の札：つぎの粒、潮、手数、マンタの力</summary>
        void Yoko_()
        {
            var K = Kg; var mado = E.Get("mado_ban"); uint si = E.C(0xffffff), fu = E.C(0x05060f), us = E.C(0xa4e0e8); float R = bx + c * 8 + 14, rw = E.VW - R;
            // つぎ
            float nw = tate ? 84 : 86, nh = tate ? 62 : 58, nx_ = tate ? E.VW - nw - 40 : M.Floor(R + rw * .5f - nw * .5f) - 10, ny_ = tate ? M.Floor(by - 92) : by - 8; if (ny_ < 4) ny_ = 4; E.Mado(mado, nx_, ny_, nw, nh, 11); E.Naka(12, nx_ + nw * .5f, ny_ + 7, "つぎの 光", us, fu); E.D(E.fg, K.t[m.na, 1], nx_ + nw * .5f - c, ny_ + nh - c - 9); E.D(E.fg, K.t[m.nb, 3], nx_ + nw * .5f, ny_ + nh - c - 9);
            E.Mado(E.Get("mado_osu"), bP.x, bP.y, bP.w, bP.h, 9); E.D(E.Get("ic_pause"), bP.x + 15, bP.y + 13);
            // 右の札：潮・吸う影
            float px = tate ? bx + c * 8 + 13 : M.Floor(R + rw * .5f - 84), pw = tate ? E.VW - px - 3 : 168, py = tate ? by - 2 : ny_ + nh + 8; if (men.sio > 0) { float ph = tate ? 76 : 54; E.Mado(mado, px, py, pw, ph, 11); int n = m.SioNokori, N = m.SioN; E.Moji(12, px + 10, py + 8, tate ? "潮まで" : "潮が うごくまで", us, 99, 0, fu); E.Kazu(n <= 1 ? "dT" : "dS", tate ? px + pw * .5f - 9 : px + pw - 16, tate ? py + 27 : py + 9, n + "", tate ? .5f : 1); float ax = tate ? px + pw * .5f + 15 : px + 24, ay = tate ? py + 33 : py + 36; for (int i = 0; i < 3; i++) { float a = .3f + .7f * M.C1(M.Sin(t * 5 - i * .9f)); YaY(ax + m.sioMuki * (i * 9 - 9) * (tate ? .6f : 1), ay, m.sioMuki, E.C(n <= 1 ? 0xffe97c : 0x7cf4ff, a)); } float gw = tate ? pw - 20 : pw - 62, gx = tate ? px + 10 : px + 50, gy = tate ? py + 56 : py + 32; for (int i = 0; i < N; i++) E.Hako(gx + i * gw / N, gy, gw / N - 2, 7, i < N - n ? E.C(n <= 1 ? 0xffc85c : 0x3ab0d8) : E.C(0x16244c)); py += ph + 5; }
            if (men.suu > 0) { float ph = tate ? 60 : 36; E.Mado(mado, px, py, pw, ph, 11); int n = Math.Max(0, m.SuuNokori); E.Moji(12, px + 10, py + (tate ? 8 : 12), tate ? "吸う影" : "光を 吸うまで", E.C(0xe49cff), 99, 0, fu); E.Kazu(n <= 2 ? "dT" : "dC", tate ? px + pw * .5f : px + pw - 16, tate ? py + 30 : py + 13, n + "", tate ? .5f : 1); py += ph + 5; }
            if (men.nusi > 0) { float ph = tate ? 50 : 36; E.Mado(mado, px, py, pw, ph, 11); E.Moji(12, px + 10, py + (tate ? 8 : 12), "うき", E.C(0xff9cd0), 99, 0, fu); float gx = tate ? px + 10 : px + 44, gw = tate ? pw - 20 : pw - 60, gy = tate ? py + 29 : py + 14; E.Hako(gx, gy, gw, 8, E.C(0x1c0c2c)); E.Hako(gx, gy, gw * m.hp / men.nusi, 8, E.C(0xff5ca8)); E.Hako(gx, gy, gw * m.hp / men.nusi, 2, E.C(0xffb0d8)); }
            if (!tate && !app.yubi && men.sio == 0 && men.suu == 0 && men.nusi == 0) { E.Mado(mado, px, py, pw, 92, 11); string[] kk = { "key_hidari", "key_ue", "key_sita", "key_X" }, kn = { "うごかす", "右へ まわす", "はやく おとす", "左へ まわす" }; for (int i = 0; i < 4; i++) { float y = py + 17 + i * 19; E.D(E.Get(kk[i]), px + 20, y); if (i == 0) E.D(E.Get("key_migi"), px + 39, y); E.Moji(12, px + 56, y - 7, kn[i], us, 99, 0, fu); } }
            // 左の札：影の数、手数、得点
            float lx = tate ? 3 : M.Floor(sx - 84), lw = tate ? bx - 16 : 168, ly = tate ? by - 2 : sui + 32, lh = tate ? 118 : 66; E.Mado(mado, lx, ly, lw, lh, 11); string na = men.no == 11 ? "なみ " + (nami + 1) : null;
            if (tate) { E.Moji(12, lx + 9, ly + 8, "のこる 影", us, 99, 0, fu); E.Kazu("dT", lx + lw * .5f, ly + 27, m.kage + "", .5f); E.Moji(12, lx + 9, ly + 48, na ?? "手数", us, 99, 0, fu); E.Kazu("dC", lx + lw - 12, ly + 49, na != null ? "" : m.te + "", 1); HosiMe(lx + 10, ly + 70); E.Kazu("dC", lx + lw - 10, ly + 95, m.ten + "", 1); }
            else { E.Moji(12, lx + 12, ly + 9, "のこる 影", us, 99, 0, fu); E.Kazu("dT", lx + 84, ly + 9, m.kage + "", 0); E.Moji(12, lx + 112, ly + 9, na ?? "手数", us, 99, 0, fu); if (na == null) E.Kazu("dC", lx + lw - 10, ly + 10, m.te + "", 1); HosiMe(lx + 12, ly + 33); E.Kazu("dC", lx + lw - 12, ly + 37, m.ten + "", 1); }
            // マンタの力
            bool ok = m.manta >= Ban.MAN; float u = ok ? M.Floor(M.Sin(t * 5) * 1.3f + .5f) : 0; E.Mado(E.Get(ok ? "mado_osu2" : "mado_osu"), bM.x, bM.y + u, bM.w, bM.h, 9); E.Moji(12, bM.x + 10, bM.y + 7 + u, tate ? "マンタ" : ok ? "マンタの 力　" : "マンタの 力", si, 99, 0, fu); if (!app.yubi) E.D(E.Get("key_C"), bM.x + bM.w - 16, bM.y + 13 + u);
            { float gx = bM.x + 10, gy = bM.y + (tate ? 30 : 30) + u; int col = tate ? 4 : 12; float gw = (bM.w - 20) / col; for (int i = 0; i < Ban.MAN; i++) { float X = gx + i % col * gw, Y = gy + i / col * 13; bool on = i < m.manta; E.Hako(X, Y, gw - 2, tate ? 10 : 9, on ? E.Mix(0x2c8cd8, 0x9cf8ff, ok ? .5f + .5f * M.Sin(t * 7 - i * .5f) : i / 12f) : E.C(0x0a1434, .8f)); } }
        }
        void HosiMe(float x, float y) { if (men.no == 11) return; int h = m.te <= men.san ? 3 : m.te <= men.ni ? 2 : 1; for (int i = 0; i < 3; i++) E.D(E.Get(i < h ? "hosis1" : "hosis0"), x + 6 + i * 15, y + 7); if (!tate && h > 1) E.Moji(12, x + 48, y + 2, "あと " + ((h == 3 ? men.san : men.ni) - m.te), E.C(0xffe97c), 99, 0, E.C(0x05060f)); }
        static void YaY(float x, float y, int d, uint col) { for (int i = 0; i < 6; i++) { E.Hako(M.Floor(x + d * i), M.Floor(y - 6 + i), 3, 1, col); E.Hako(M.Floor(x + d * i), M.Floor(y + 6 - i), 3, 1, col); } }
        void Fukidasi()
        {
            if (msT > 2.4f || dan == D.Kekka || dan == D.Yasumi) return; float w = E.Haba(12, ms) + 20, k = M.C1(msT / .12f), y = sy - (tate ? 92 : 82) + (1 - k) * 6, x = M.Clamp(sx - w * .5f, 3, Math.Max(3, E.VW - w - 3)); if (y < 3) y = 3; if (tate && x + w > E.VW - 130) x = 3; float a = M.C1((2.4f - msT) * 5) * k; E.Mado(E.Get("mado_fuki"), x, y, w, 24, 5, E.C(0xffffff, a)); E.D(E.Get("sippo"), sx + 2, y + 23, E.C(0xffffff, a)); E.Moji(12, x + 10, y + 6, ms, E.C(0x1c2450, a));
        }
        static readonly string[] YN = { "key_hidari", "key_migi", "key_sita", "ic_nao", "ic_nao2" };
        void Botans() { if (dan != D.Asobu && dan != D.Hajime) return; for (int i = 0; i < 5; i++) { var q = bK[i]; bool on = osK == i; float y = q.y + (on ? 2 : 0); E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), q.x, y, q.w, q.h, 9, E.C(0xffffff, tate ? 1 : .72f)); E.X(E.fg, E.Get(YN[i]), q.x + q.w * .5f, y + q.h * .5f - 2, 2, 2); } }
        void HajimeKaku()
        {
            float k = M.Out(M.C1(dT / .3f)); E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .5f * k)); float w = Math.Min(374, E.VW - 10), h = men.setu == "" ? 66 : 138, x = M.Floor(cx - w * .5f), y = M.Floor(E.VH * .45f - h * .5f + (1 - k) * 20); E.Mado(E.Get("mado_ban"), x, y, w, h, 11); E.Naka(12, cx, y + 13, men.no == 11 ? "なみ " + (nami + 1) : "手当て　その " + men.no, E.C(0xa4e0e8, k), E.C(0x05060f)); E.FutoNaka(cx, y + 29, men.na, 0xffffff, 0xa4f4e4, 0x0c2450, k); if (men.setu == "") return; string s = Moji.Oru(12, men.setu + "\n" + men.setu2, w - 36); E.Moji(12, x + 18, y + 60, s, E.C(0xf4fbff, k), (int)((dT - .4f) * 60), 17, E.C(0x05060f));
            if (!app.yubi) { if (men.no == 1) { float X = cx - 140, Y = y + h + 14; string[] a = { "key_hidari", "key_migi", "", "うごかす", "key_ue", "", "まわす", "key_sita", "", "はやく" }; foreach (var z in a) { if (z == "") { X += 2; continue; } if (z.StartsWith("key")) { E.D(E.Get(z), X + 8, Y); X += 18; } else { E.Moji(12, X + 2, Y - 7, z, E.C(0xffffff, k), 99, 0, E.C(0x05060f)); X += E.Haba(12, z) + 14; } } } else if (men.no == 3) { E.D(E.Get("key_C"), cx - 50, y + h + 14); E.Moji(12, cx - 36, y + h + 7, "マンタを よぶ", E.C(0xffffff, k), 99, 0, E.C(0x05060f)); } } else if (men.no == 1) E.Naka(12, cx, y + h + 8, "なぞって うごかす　ふれて まわす", E.C(0xffffff, k), E.C(0x05060f));
        }
        void KekkaKaku()
        {
            float x, y, w, h; Ban_(out x, out y, out w, out h); float k = M.Out(M.C1(dT / .3f)); E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .42f * k)); y += M.Floor((1 - k) * 24); E.Mado(E.Get("mado_ban"), x, y, w, h, 11); E.FutoNaka(cx, y + 12, men.no == 11 ? "終わりのない 夜" : men.na, 0xffffff, 0xa4f4e4, 0x0c2450);
            if (men.no == 11) { E.Naka(16, cx, y + 44, (nami + 1) + "つめの なみまで", E.C(0xf4fbff), E.C(0x05060f)); if (sin && dT > 1) { E.D(E.Get("k_sin"), cx, y + 84); } } else if (kati) for (int i = 0; i < 3; i++) { float X = cx + (i - 1) * 46, z = i < hosiN ? M.Back(M.C1(hT[i] / .25f), 3) : 1; E.X(E.Get(i < hosiN ? "hosi1" : "hosi0"), X, y + 56, z * 1.5f, z * 1.5f); if (i < hosiN && hT[i] < .3f) tb.Kirari(X, y + 56, E.C(0xffe97c), 8, 60); } else E.Naka(12, cx, y + 50, "まだ、夜は 明けていません。", E.C(0xf4fbff), E.C(0x05060f));
            float ry = y + 88 + (men.no == 11 ? 16 : 0); Gyo(x, w, ry, "得点", ((int)tenM) + ""); if (men.no != 11) { Gyo(x, w, ry + 20, "手数", m.te + ""); Gyo(x, w, ry + 40, "いちばん長い れんさ", m.rensaMax + ""); } er.Kaku(M.C1((dT - .6f) * 4));
        }
        void Gyo(float x, float w, float y, string s, string v) { E.Moji(12, x + 28, y + 5, s, E.C(0xa4e0e8), 99, 0, E.C(0x05060f)); E.Kazu("dS", x + w - 28, y + 3, v, 1); }
    }
}
