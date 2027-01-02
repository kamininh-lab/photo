// 遊ぶ画面の、描く方
using System;
using System.Collections.Generic;

namespace Raji
{
    public sealed partial class Dai
    {
        // ---- 車の絵（色 5 × 姿） ----
        static Sp[][] kuru; static readonly string[] SU = { "w0", "w1", "t0", "d0", "d1", "b0", "b1", "h0", "h1", "n0", "n1", "k0" }; public static Sp Kuruma(int n, int s) { if (kuru == null) { kuru = new Sp[5][]; for (int i = 0; i < 5; i++) { kuru[i] = new Sp[SU.Length]; for (int j = 0; j < SU.Length; j++) kuru[i][j] = E.Get("rc_" + "abcdz"[i] + "_" + SU[j]); } } return kuru[n == 12 ? 4 : (n - 1) % 4][s]; }
        int SpI(Su s, int x, int y) { int f = (x / 3 ^ y / 3) & 1, g = (int)(t * 12) & 1; switch (s) { case Su.Tomaru: return 2; case Su.Horu: return 3 + g; case Su.Kudaku: return 5 + g; case Su.Hasi: return 7 + ((int)(t * 5) & 1); case Su.Noboru: return 9 + g; case Su.Make: return 11; default: return f; } }

        string ms = ""; float msT = 99, msL; int tx, ty; bool tamaAru;
        void Iu(string s, float l) { if (mihonAsobi) return; ms = s; msT = 0; msL = l; }
        /// <summary>たまりんの立つ所。かごの となりに 頭の入る高さが無ければ、その上の地面</summary>
        void TamaBasyo() { tx = Math.Min(Ban.W - 20, men.goal[0] + 31); ty = men.goal[1]; while (ty > 62) { bool ok = true; for (int y = ty - 56; y < ty && ok; y += 3) for (int x = tx - 14; x <= tx + 14; x += 7) if (m.Ka(Math.Min(639, x), y) != 0) { ok = false; break; } if (ok) break; ty--; while (ty > 0 && m.Ka(tx, ty) == 0) ty--; while (ty > 0 && m.Ka(tx, ty - 1) != 0) ty--; } tamaAru = ty > 56; }

        public override void Kaku()
        {
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(tomeru && dan == D.Asobu ? 0x5c6c8c : 0x808080)); E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x0a0c26)); E.dx = modT >= 0 ? M.Sin(modT * 90) * 2 : 0;
            Keshiki(); KurumaZenbu(); E.dx = 0; if (modT >= 0) ModoruKaku(); if (tomeru && dan == D.Asobu) TomeKaku(); Yousu(); tb.Kaku(); Fukidasi(); if (tate) Tizu(); Panel();
            if (dan == D.Hajime) HajimeKaku(); float cx = M.Floor(E.VW * .5f);
            if (dan == D.Asobu && dT < 1f && !mihonAsobi) { float k = M.Back(M.C1(dT / .25f)) * (1 - M.In((dT - .7f) / .3f)), z = Math.Min(1, (E.VW - 10) / E.Get("k_hajime").w); if (k > 0) E.X(E.Get("k_hajime"), cx, oy + 110, k * z, k * z); }
            if (dan == D.Owari && dT > .25f) { var s = E.Get(hosi == 0 ? "k_make" : m.goal == m.N ? "k_zenbu" : "k_kati"); float k = M.Back(M.C1((dT - .25f) / .3f)) * Math.Min(1, (E.VW - 10) / s.w); E.X(s, cx, oy + 110, k, k); } if (dan == D.Kekka) KekkaKaku();
            if (otehon && !mihonAsobi && dan == D.Asobu) { E.Mado(E.Get("mado_ban"), cx - 52, oy + 6, 104, 22, 9); E.Naka(12, cx, oy + 11, "お手本", E.C(0xffe97c), E.C(0x05060f)); } if (mihonAsobi) E.Naka(12, cx, oy + 20, "ふれると、題の画面へ", E.C(0xffffff, .7f + .3f * M.Sin(t * 3)), E.C(0x0a1030));
            if (dan == D.Yasumi) { E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .74f)); E.FutoNaka(cx, E.VH * .5f - er.b.Count * 16 - 18, "ひとやすみ", 0xffffff, 0xb8e0fa, 0x0c1a40); er.Kaku(); }
        }
        float Gura(float x) { return M.Floor(M.Sin(x * .11f + t * 2.2f) * 1.3f + M.Sin(x * .037f - t * 1.3f) * 1.2f + .5f); }
        void Mizu(Kami k, float x, float y, float w, float h, bool awa) { float x0 = X(x), y0 = Y(y); for (float i = 0; i < w; i += 4) { float u = Gura(x + i), ww = Math.Min(4, w - i); E.Hako(k, x0 + i, y0 + u, ww, h - u, E.C(0x2478b4, .74f)); E.Hako(k, x0 + i, y0 + u, ww, 2, E.C(0xd4f8ff, .95f)); E.Hako(k, x0 + i, y0 + u + 2, ww, 3, E.C(0x6cd0ec, .7f)); } for (int i = 0; i < w / 15; i++) { float q = M.Fr(i * .618f + t * .03f) * w, v = 6 + M.Fr(i * .37f) * Math.Max(4, h - 8); if (v < h - 1 && M.Sin(t * 1.6f + i * 2.1f) > 0) E.Hako(k, M.Floor(x0 + q), M.Floor(y0 + v), Math.Min(w - q, 7 + i % 3 * 4), 1, E.C(0xa4ecf8, .7f)); } }
        void Keshiki()
        {
            var b = E.Get("b_" + men.ba); var j = E.Get("jimen"); float x0 = X(0); if (!tate && ox > 0) { float w = Math.Min(ox, 320); foreach (var z in new[] { b, j }) { E.D(E.bg, z, x0, oy, E.SIRO, 0, 0, true); E.D(E.bg, z, x0 + 1280, oy, E.SIRO, 0, 0, true); } E.Hako(E.bg, 0, oy, x0, 264, E.C(0x0c1a40, .5f)); E.Hako(E.bg, x0 + 640, oy, E.VW - x0 - 640, 264, E.C(0x0c1a40, .5f)); }
            E.D(E.bg, b, x0, oy);
            foreach (var q in men.yuge) { E.D(E.bg, E.Get("yugeana"), X(q.x + q.w * .5f), Y(q.y + q.h) - 7); for (int i = 0; i < 9; i++) { float k = M.Fr(t * .32f + i * .111f), u = M.Sin(t * 1.3f + i * 2) * 3; var s = E.Get("yu" + i % 4); float z = .7f + k * .5f; E.X(E.bg, s, X(q.x + q.w * .5f) + u, Y(q.y + q.h - 6 - k * (q.h + 6)), z * q.w / 38f, z, 0, E.C(0xffffff, .62f * M.C1(k * 6) * M.C1((1 - k) * 3))); } }
            foreach (var q in men.mizu) Mizu(E.bg, q.x, q.y, q.w, q.h, false);
            E.D(E.bg, j, x0, oy);
            foreach (var q in men.nagare) { float y = Y(q.y + q.h - 2); E.Hako(E.bg, X(q.x - 8), y - 3, q.w + 16, 5, E.C(0x58bce4, .78f)); E.Hako(E.bg, X(q.x - 8), y - 4, q.w + 16, 1, E.C(0xe4fcff, .9f)); for (int i = 0; i < 30; i++) { float k = M.Fr(i * .0333f + t * .28f * q.d * (q.d > 0 ? 1 : 1)), xx = X(q.x - 8 + k * (q.w + 4)); E.Hako(E.bg, M.Floor(xx), y - 3 + i % 4, 6 + i % 3 * 5, 1, E.C(i % 3 == 0 ? 0xffffff : 0xa8ecfc, .9f)); } for (int i = 0; i < 5; i++) { float k = M.Fr(i * .2f + .07f + t * .24f * q.d), xx = X(q.x + k * q.w); for (int z = 0; z < 4; z++) E.Hako(E.bg, M.Floor(xx + z * 5), y - 2 + ((int)(M.Sin(t * 5 + z + i) * 1.2f + 1)), 6, 1, E.C(0xfffdf0)); } float ex = q.d > 0 ? q.x + q.w + 8 : q.x - 8, ey = q.y + q.h; for (int i = 0; i < 12; i++) { float k = M.Fr(t * 1.3f + i * .083f), fx = ex + q.d * (k * 14), fy = ey - 4 + k * k * 90; if (fy < 250) E.Hako(E.bg, M.Floor(X(fx)), M.Floor(Y(fy)), 2, 5, E.C(0xc8f4ff, .8f * (1 - k))); } }      // そうめんが、ながれてくる
            if (men.sio != null) { float y = (float)m.Takasa(modT >= 0 ? M.Lerp(m.t, modKo, M.C1(modT / .55f)) : m.t); Mizu(E.bg, men.sio.x, y, men.sio.w, 264 - y, true); }
            foreach (var q in men.kasatate) E.D(E.bg, E.Get("kasatate"), X(q.x + q.w * .5f), Y(q.y + q.h) - 2);
            // とどけ先：旗と かご。出口の箱
            float gx = X(men.goal[0]), gy = Y(men.goal[1]); E.D(E.bg, E.Get("hata" + ((int)(t * 4) & 1)), gx - 20, gy); Tubu.Akari(E.hikari, gx, gy - 8, 44, E.C(0x40381c, .8f + .2f * M.Sin(t * 3)));
            E.D(E.bg, E.Get("deguti"), X(men.de[0]), Y(men.de[1]) - 2); E.Hako(E.bg, X(men.de[0]) - 17, oy, 2, Math.Max(0, men.de[1] - 48), E.C(0xa88858)); E.Hako(E.bg, X(men.de[0]) + 15, oy, 2, Math.Max(0, men.de[1] - 48), E.C(0xa88858));
        }
        void KurumaZenbu()
        {
            if (tamaAru) { bool yo = hataT < 1f || dan == D.Owari && hosi > 0 || dan == D.Kekka && hosi > 0; string n = yo ? "h_t_cheer" + ((int)(t * 6) & 1) : msT < msL ? "h_t_front" + ((int)(t * 3) & 1) : "h_t_left" + ((int)(t * 2.5f) & 3); float u = yo ? M.Abs(M.Sin(t * 9)) * 5 : 0; E.D(E.Get(n), X(tx), Y(ty) + 1 - u); }
            if (modT >= 0) { float k = M.IO(modT / .55f); int i = Math.Max(modB, (int)(modA + (modB - modA) * k)); if (i >= 0 && i < atoL.Count) { var L = atoL[i]; for (int n = 0; n < L.Length; n++) if ((L[n].f & 2) == 0) Hitotu(n + 1, L[n].x, L[n].y, L[n].d, (Su)L[n].s, (L[n].f & 1) != 0, 0, E.C(0xa8d8ff), 40); } return; }
            for (int p = 0; p < 2; p++) foreach (var r in m.R)
                {
                    bool kin = r.s != Su.Aruku && r.s != Su.Otiru; if (kin != (p == 1)) continue; float al = 1; int y = r.y; if (r.s == Su.Goal) { float k = r.st / 22f; if (k > 1) continue; E.X(Kuruma(r.n, 0), X(r.x), Y(r.y) - 14 * M.Sin(k * M.PI) - 8 * k, 1 - .4f * k, 1 - .4f * k, 0, E.C(0xffffff, 1 - M.In(k))); continue; }
                    if (r.s == Su.Make) { if (r.st > 150) continue; al = M.C1((150 - r.st) / 40f); if (r.mizu) y += Math.Min(10, r.st / 6) + (int)(M.Sin(r.st * .12f) * 1.5f) - 4; else y -= (int)(M.Abs(M.Sin(r.st * .22f)) * 9 * M.C1(1 - r.st / 40f)); }
                    Hitotu(r.n, r.x, y, r.d, r.s, r.hiraku, r.st, E.C(0xffffff, al), utuN == r.n && utuT < .12f ? 200 : 0);
                    if (!r.Soto) { float h = Y(r.y) - (r.s == Su.Hasi ? 30 : r.hiraku ? 40 : 22); int c = (r.kudaku ? 1 : 0) + (r.noboru ? 1 : 0) + (r.kasa && !r.hiraku ? 1 : 0); float x = X(r.x) - (c - 1) * 5; if (r.kudaku) { E.D(E.Get("m_kudaku"), x, h); x += 10; } if (r.noboru) { E.D(E.Get("m_noboru"), x, h); x += 10; } if (r.kasa && !r.hiraku) E.D(E.Get("m_kasa"), x, h); }
                }
            E.D(E.Get("kago" + (m.goal == 0 ? 0 : m.goal < 5 ? 1 : m.goal < 9 ? 2 : 3)), X(men.goal[0]), Y(men.goal[1]) + 1 - (hataT < .15f ? 2 : 0));
        }
        void Hitotu(int n, int x, int y, int d, Su s, bool kasa, int st, uint c, int fl) { float X_ = X(x), Y_ = Y(y); if (kasa) E.D(E.Get("kasa"), X_, Y_ - 12 + M.Floor(M.Sin(t * 5 + n) * 1), c); E.D(Kuruma(n, SpI(s, x, y)), X_, Y_, c, 0, fl, d < 0); if (s == Su.Aruku) Tubu.Akari(E.hikari, X_ + d * 14, Y_ - 6, 15, E.C(0x304850)); }
        /// <summary>えらんでいる車の しるし と、ふえの輪</summary>
        void Yousu()
        {
            if (fueT < .6f && tamaAru) for (int i = 0; i < 3; i++) { float k = fueT * 2 - i * .2f; if (k > 0 && k < 1) E.X(E.Get("fuewa"), X(tx) - 8, Y(ty) - 30, k * 6, k * 6, 0, E.C(0xffe97c, (1 - k) * .8f)); } if (dan != D.Asobu || modT >= 0 || otehon) return;
            if (tomeru) foreach (var r in m.R) if (!r.Soto && r.s != Su.Tomaru) { float x = X(r.x) + r.d * (15 + M.Floor(M.Fr(t * 1.5f) * 3)), y = Y(r.y) - 8; for (int i = 0; i < 4; i++) E.Hako(x + (r.d > 0 ? i : -i), y - 3 + i, 1, 7 - i * 2, E.C(0xffffff)); }
            int n = ue > 0 ? ue : sel; if (n < 1 || n > m.R.Count || m.R[n - 1].Soto) return; { var r = m.R[n - 1]; bool ok = yaku >= 0 && m.Dekiru((Yaku)yaku, r); uint c = E.C(ok ? 0xffe97c : 0xb0b8d0), k = E.C(0x0a0c26); float x = X(r.x), y = Y(r.y) - 8, u = 13 + M.Floor(M.Sin(t * 7) + .5f); for (int p = 0; p < 2; p++) for (int i = 0; i < 4; i++) { float sx = i % 2 == 0 ? -1 : 1, sy = i < 2 ? -1 : 1, e = p == 0 ? 1 : 0; float ax = x + sx * u, ay = y + sy * u; E.Hako(Math.Min(ax, ax - sx * 5) - e, ay - e, 5 + e * 2, 2 + e * 2, p == 0 ? k : c); E.Hako(sx < 0 ? ax - e : ax - 2 - e, Math.Min(ay, ay - sy * 5) - e + (sy > 0 ? 1 : 0), 2 + e * 2, 5 + e * 2, p == 0 ? k : c); } string s = r.n + "ごう" + (ok ? r.s == Su.Tomaru ? "　はなす" : "　" + YN[yaku] : ""); E.Naka(12, M.Clamp(x, 40, E.VW - 40), y - u - 17, s, c, k); }
        }
        void Fukidasi()
        {
            if (msT > msL || dan == D.Kekka || dan == D.Yasumi || dan == D.Hajime) return; float w = E.Haba(12, ms) + 20, k = M.C1(msT / .12f), a = M.C1((msL - msT) * 5) * k; float bx = tamaAru ? X(tx) : X(men.goal[0]), by = (tamaAru ? Y(ty) - 62 : Y(men.goal[1]) - 50), x = M.Clamp(bx - w * .6f, 4, E.VW - w - 4), y = Math.Max(oy + 2, by - 24 + (1 - k) * 6); E.Mado(E.Get("mado_fuki"), x, y, w, 24, 5, E.C(0xffffff, a)); if (bx > x + 8 && bx < x + w - 2) E.D(E.Get("sippo"), Math.Min(bx, x + w - 12), y + 23, E.C(0xffffff, a)); E.Moji(12, x + 10, y + 6, ms, E.C(0x1c2450, a));
        }
        void TomeKaku()
        {
            float k = M.C1(tomeT / .2f), x0 = tate ? 0 : X(0), w = tate ? E.VW : 640; for (float i = 16 - (tate ? M.Floor(cam) % 32 : 0); i < w; i += 32) if (i >= 0) E.Hako(E.bg, x0 + i, oy, 1, 264, E.C(0x9cd4ff, .20f * k)); for (int i = 1; i < 9; i++) E.Hako(E.bg, x0, oy + i * 32 - 12, w, 1, E.C(0x9cd4ff, .20f * k)); float a = .75f + .25f * M.Sin(t * 4); E.Mado(E.Get("mado_ban"), E.VW * .5f - 66, oy + 5, 132, 23, 9); E.Naka(12, E.VW * .5f, oy + 11, "時を 止めています", E.C(0xb8e8ff, a), E.C(0x05060f));
        }
        void ModoruKaku() { float k = M.C1(modT / .55f); for (int i = 0; i < 26; i++) { float y = M.Fr(i * .618f - modT * 2.4f) * 264, w = 40 + i % 5 * 50, x = M.Fr(i * .37f - modT * 3) * (E.VW + w) - w; E.Hako(x, oy + M.Floor(y), w, 1 + i % 3, E.C(0xc8ecff, .5f)); } E.Hako(0, oy, E.VW, 264, E.C(0x4c9cff, .22f * M.Sin(k * M.PI))); E.X(E.Get("ic_haya"), E.VW * .5f, oy + 120, -4, 4, 0, E.C(0xffffff, M.Sin(k * M.PI))); }

        // ---- 上の札と、下の札 ----
        void Kami_()
        {
            float y0 = tate ? oy - 30 : oy - 26; if (E.VH > 372 || tate) E.Hako(0, 0, E.VW, oy, E.C(0x0c1a40)); else E.Hako(0, 0, E.VW, oy, E.C(0x0c1a40)); E.Hako(0, oy - 2, E.VW, 2, E.C(0x4a84cc)); uint us = E.C(0xb8e0fa), fu = E.C(0x05060f); float x = tate ? 6 : ox + 8; E.Moji(tate ? 12 : 16, x, y0 + (tate ? 9 : 5), men.no + "　" + men.na, E.C(0xffffff), 99, 0, fu);
            float gx = tate ? 138 : ox + 210; E.D(E.Get("nat0"), gx, y0 + 14); bool ok = m.goal >= men.hituyou; int gz = tate ? 2 : 1; float w = E.Kazu(ok ? "dT" : "dS", gx + 9 + gz * 3, y0 + (tate ? -3 : 7), m.goal + "", 0, E.SIRO, hataT < .1f ? 220 : 0, gz) * gz; E.Moji(12, gx + 11 + gz * 3 + w, y0 + 9, "/ " + men.hituyou + " だい", ok ? E.C(0xffe97c) : us, 99, 0, fu);
            float hx = tate ? 250 : ox + 335; E.Moji(12, hx, y0 + 9, tate ? "役" : "つかった 役", us, 99, 0, fu); hx += tate ? 14 : 70; bool ov = m.tukatta > men.te; w = E.Kazu("dT", hx + 3, y0 + 9, m.tukatta + "", 0, ov ? E.C(0xff9a84) : E.SIRO); E.Moji(12, hx + w + 7, y0 + 9, "/ " + men.te, ov ? E.C(0xff9a84) : us, 99, 0, fu);
            float tx_ = tate ? E.VW - 8 : ox + 632; string tm = m.t / 3600 + ":" + (m.t / 60 % 60).ToString("00"); E.Moji(12, tx_ - E.Haba(12, tm), y0 + 9, tm, us, 99, 0, fu);
            // 12 台のならび：出る前・走っている・ついた・ひっくり返った
            float nx_ = tate ? 0 : ox + 480; if (!tate) for (int i = 0; i < 12; i++) { Car r = i < m.R.Count ? m.R[i] : null; uint c = r == null ? E.C(0x2c58a8) : r.s == Su.Goal ? E.C(0xffce48) : r.s == Su.Make ? E.C(0x7e1c40) : E.C(0x7ce8ff); E.Hako(nx_ + i * 9, y0 + 9, 8, 9, fu); E.Hako(nx_ + 1 + i * 9, y0 + 10, 6, 7, c); }
            if (men.sio != null) { bool h; float s = m.SioMade(out h); string z = h ? "潮が みちるまで " : "潮が ひくまで "; float ww = E.Haba(12, z + "00") + 16, xx = tate ? E.VW - ww - 4 : X(men.sio.x) + 4; E.Mado(E.Get("mado_ban"), xx, oy + 31, ww, 22, 9); E.Moji(12, xx + 8, oy + 36, z + (int)Math.Ceiling(s), E.C(h && s < 5 ? 0xff9a84 : h ? 0xffe97c : 0x9ce0ff), 99, 0, fu); }
        }
        void Panel()
        {
            Kami_(); float top = tate ? oy + Ban.H : py_; if (!tate) { E.Hako(0, top, E.VW, E.VH - top, E.C(0x0c1a40)); E.Hako(0, top, E.VW, 2, E.C(0x4a84cc)); for (float i = 0; i < E.VW; i += 16) E.Hako(i, top + 3, 1, E.VH - top, E.C(0x2c58a8, .30f)); }
            for (int i = 0; i < 7; i++) Fuda(i); bool z = dan == D.Asobu; Ko(bT, tomeru ? "ic_saisei" : "ic_pause", tomeru ? "うごく" : "時を とめる", "Space", tomeru, 0x0c2a5a); Ko(bH, "ic_haya", "はやく", "V", hayai, 0); Ko(bM, "ic_modoru", "5秒 もどす", "X", modHikaru && ((int)(t * 4) & 1) == 0, 0); Ko(bP, "ic_yasumi", "休む", "Esc", false, 0);
        }
        void Ko(Botan q, string ic, string s, string key, bool on, int c)
        {
            E.Mado(E.Get(on ? "mado_osu2" : "mado_osu"), q.x, q.y, q.w, q.h, 9); float cx = M.Floor(q.x + q.w * .5f); if (ic == "ic_yasumi") for (int i = 0; i < 3; i++) { E.Hako(cx - 8, q.y + 13 + i * 5, 16, 3, E.C(0x0a0c26)); E.Hako(cx - 7, q.y + 13 + i * 5, 14, 2, E.SIRO); } else E.X(E.Get(ic), cx, q.y + (tate ? 16 : 19), tate ? 1.5f : 2, tate ? 1.5f : 2); string[] a = s.Split(' '); if (tate) E.Naka(12, cx, q.y + q.h - 19, s.Replace(" ", ""), E.SIRO, E.C(0x05060f)); else if (a.Length == 1 || q.w < 40) E.Naka(12, cx, q.y + 38, s, E.SIRO, E.C(0x05060f)); else { E.Naka(12, cx, q.y + 31, a[0], E.SIRO, E.C(0x05060f)); E.Naka(12, cx, q.y + 43, a[1], E.SIRO, E.C(0x05060f)); }
        }
        void Fuda(int i)
        {
            var q = bY[i]; int n = m.nokori[i]; bool aru = men.yaku[i] > 0, on = yaku == i && i < 6, k = i < 3, f = i == 6; float u = osY[i] < .1f ? 2 : on ? -M.Floor(M.Abs(M.Sin(t * 4)) * 1.9f) : 0, x = q.x, y = q.y + u, cx = M.Floor(x + q.w * .5f); E.Mado(E.Get(on ? "mado_osu2" : "mado_ban"), x, y, q.w, q.h, on ? 9 : 11);
            if (!aru) { E.Naka(12, cx, y + q.h * .5f - 6, YN[i], E.C(0x3c5c98), 0); return; } int iro = f ? 0x2c8450 : k ? 0xb8344c : 0x2c58a8; E.Hako(x + 5, y + 5, q.w - 10, q.h - 10, E.C(on ? iro : iro, on ? .9f : n > 0 ? .55f : .18f)); var s = E.Get("y_" + YK[i]); float iy = tate ? y + 24 + (q.h - 46) * .5f - 8 : y + 27; E.D(s, cx - (tate ? 0 : 1), iy, E.C(0xffffff, n > 0 ? 1 : .35f)); E.Naka(12, cx, y + q.h - 18, YN[i], E.C(0xffffff, n > 0 ? 1 : .5f), E.C(0x05060f));
            { float bx = x + q.w - 19, by = y + 5; E.Hako(bx, by, 14, 16, E.C(0x0a0c26, .85f)); E.Hako(bx, by + 16, 14, 1, E.C(n > 0 ? 0xffce48 : 0x3c5c98)); E.Kazu(n > 0 ? "dT" : "dC", bx + 8, by + (n > 0 ? 2 : 4), n + "", .5f, E.C(0xffffff, n > 0 ? 1 : .6f)); } if (!app.yubi && !tate) E.D(E.Get(f ? "key_C" : "key_" + (i + 1)), x + 12, y + 12);
        }
        void Tizu()
        {
            float z = .6f, x0 = 8, y0 = mapY; E.Hako(0, oy + Ban.H, E.VW, E.VH - oy - Ban.H, E.C(0x0c1a40)); for (float i = 0; i < E.VW; i += 16) E.Hako(i, oy + Ban.H, 1, E.VH - oy - Ban.H, E.C(0x2c58a8, .30f)); E.Hako(0, oy + Ban.H, E.VW, 2, E.C(0x4a84cc)); E.Hako(x0 - 2, y0 - 2, 388, 162, E.C(0x4a84cc)); E.Hako(x0, y0, 384, 158, E.C(0x183468)); foreach (var q in men.mizu) E.Hako(x0 + q.x * z, y0 + q.y * z, q.w * z, q.h * z, E.C(0x3c9cd8)); foreach (var q in men.yuge) E.Hako(x0 + q.x * z, y0 + q.y * z, q.w * z, q.h * z, E.C(0xffffff, .3f)); E.X(E.Get("jimen"), x0, y0, z, z); if (men.sio != null) { float y = (float)m.Takasa(m.t); E.Hako(x0 + men.sio.x * z, y0 + y * z, men.sio.w * z, (264 - y) * z, E.C(0x3c9cd8, .7f)); }
            E.Hako(x0 + men.goal[0] * z - 2, y0 + men.goal[1] * z - 12, 2, 12, E.SIRO); E.Hako(x0 + men.goal[0] * z, y0 + men.goal[1] * z - 12, 8, 6, E.C(0xffce48)); E.Hako(x0 + men.de[0] * z - 6, y0 + men.de[1] * z - 10, 12, 7, E.C(0x7cb4e8)); foreach (var r in m.R) if (!r.Soto) { E.Hako(x0 + r.x * z - 3, y0 + r.y * z - 6, 6, 6, E.C(0x0a0c26)); E.Hako(x0 + r.x * z - 2, y0 + r.y * z - 5, 4, 4, E.C(r.s == Su.Tomaru ? 0x7ce8ff : r.n == 12 ? 0xffa030 : 0xffffff)); }
            float a = x0 + cam * z, w = E.VW * z; for (int i = 0; i < 4; i++) E.Hako(i == 1 ? a + w - 2 : a, i == 3 ? y0 + 156 : y0, i < 2 ? 2 : w, i < 2 ? 158 : 2, E.C(0xffe97c));
        }
        void HajimeKaku()
        {
            if (mihonAsobi) return; float k = M.Out(M.C1(dT / .3f)), cx = M.Floor(E.VW * .5f); if (nidome) { E.FutoNaka(cx, oy + 90, men.na, 0xffffff, 0xb8e0fa, 0x0c1a40, k); return; } E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .46f * k)); float w = Math.Min(430, E.VW - 10); string s = Moji.Oru(16, men.setu + "\n" + men.setu2, w - 40); int gy = s.Split('\n').Length; float h = 84 + gy * 23, x = M.Floor(cx - w * .5f), y = M.Floor(oy + 132 - h * .5f + (1 - k) * 20); E.Mado(E.Get("mado_ban"), x, y, w, h, 11);
            E.Naka(12, cx, y + 12, "おつかい　その " + men.no + "　　とどける物：" + App.BUHIN[men.no - 1], E.C(0xb8e0fa, k), E.C(0x05060f)); E.FutoNaka(cx, y + 28, men.na, 0xffffff, 0xffd880, 0x5a2410, k); E.Moji(16, x + 20, y + 58, s, E.C(0xf4fbff, k), (int)((dT - .3f) * 60), 23, E.C(0x05060f)); if (dT > 1) E.D(E.Get("hana1"), x + w - 20, y + h - 18 - M.Abs(M.Sin(t * 4)) * 3);
        }
        void KekkaKaku()
        {
            float x, y, w, h; Waku(out x, out y, out w, out h); float k = M.Out(M.C1(dT / .3f)), cx = x + w * .5f; E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .5f * k)); y += M.Floor((1 - k) * 24); E.Mado(E.Get("mado_ban"), x, y, w, h, 11); if (otehon) { E.FutoNaka(cx, y + 20, "お手本は、ここまで", 0xffffff, 0xb8e0fa, 0x0c1a40); er.Kaku(M.C1((dT - .4f) * 4)); return; }
            E.FutoNaka(cx, y + 12, hosi > 0 ? App.BUHIN[men.no - 1] + "が、とどいた！" : "あと " + (men.hituyou - m.goal) + "台", 0xffffff, hosi > 0 ? 0xffd880 : 0xb8e0fa, hosi > 0 ? 0x5a2410 : 0x0c1a40); string[] s = { men.hituyou + "台 とどける", "12台 ぜんぶ とどける", "役 " + men.te + "つまでで とどける" }, v = { m.goal + "台", m.goal + "台", m.tukatta + "つ" }; int c = 0;
            for (int i = 0; i < 3; i++) { bool on = (hosi >> i & 1) != 0; float X_ = x + 34, Y_ = y + 58 + i * 32, q = on ? (dT - .35f - .32f * c++) / .25f : 1; if (on && q > 0 && q < 1.2f) tb.Kirari(X_, Y_, E.C(0xffe97c), 8, 60); bool deta = on && q > 0; E.X(E.Get(deta ? "hosi1" : "hosi0"), X_, Y_, deta ? M.Back(M.C1(q), 3) : 1, deta ? M.Back(M.C1(q), 3) : 1); E.Moji(16, X_ + 24, Y_ - 8, s[i], deta ? E.C(0xffffff) : E.C(0x8ca4cc), 99, 0, E.C(0x05060f)); E.Moji(12, x + w - 22 - E.Haba(12, v[i]), Y_ - 5, v[i], E.C(0xb8e0fa), 99, 0, E.C(0x05060f)); }
            if (sin && hosi > 0 && hosi0 > 0) E.Moji(12, x + w - 70, y + 14, "星が ふえた！", E.C(0xffe97c), 99, 0, E.C(0x05060f)); er.Kaku(M.C1((dT - .5f) * 4));
        }
    }
}
