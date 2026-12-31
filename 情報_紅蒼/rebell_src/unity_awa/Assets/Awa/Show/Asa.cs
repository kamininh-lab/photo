// 結び。機屋の軒先へ糸をそっと返し、縁側で二つめのお守りを縫い上げて、眠る。ことばは少なく、光と音で
using System;
using System.Collections.Generic;

namespace Awa
{
    /// <summary>機屋の軒先。取り返した糸を、朝いちばんに、だれにも言わずに返す</summary>
    public sealed class Kaesu : Bamen
    {
        const int N = 10; const string KOTOBA = "これは、おばあちゃんの。\n……これだけ、いただきます。"; readonly Basho bs = new Basho("hata"); readonly Hono h = new Hono(); readonly Tubu tb = new Tubu(); int dan, tome; float dt1, n; readonly float[] kakT = new float[N]; bool hajime2;
        public override void Hajime() { app.pg.Kyoku("asa", 1); app.pg.Oto("tori", 0, .6f, .5f, 1.2f); Oku(); h.kaban = true; h.nuida = true; h.Fudan("aruku"); h.x = Math.Min(-20, X(0) - 90); h.y = HY; bs.ake = .40f; for (int i = 0; i < N; i++) kakT[i] = -1; }
        void Oku() { bs.soko = 82; bs.ageru = Math.Max(0, M.Floor((E.VH - 360) * .5f) + 290 - (E.VH - 94)); } float HY { get { return bs.OY + 290; } }
        float X(int i) { return bs.OX + (E.VW > E.VH ? 142 + i * 38 : 132 + i * 25); }
        public override void Kawaru(float w0, float h0) { Oku(); if (tome < 5) h.x = Math.Min(h.x, X(tome * 2) - 8); else h.x = X(9) - 20; }
        public override void Susumu(float dt, ref Te te)
        {
            Oku(); t += dt; dt1 += dt; bs.Susumu(dt); h.Susumu(dt); tb.Susumu(dt); h.y = HY; bs.ake = Math.Min(.66f, bs.ake + dt * .022f); if (t < .5f) return; for (int i = 0; i < N; i++) if (kakT[i] >= 0) kakT[i] += dt;
            if (Katari.TobuOsu(te)) { app.pg.Oto("osu", 0, 1, 0, 0); if (!hajime2) { hajime2 = true; app.KaiwaOwari("kaesu"); } return; }
            switch (dan)
            {
                // 歩いては止まり、二束ずつ、竿にかけていく
                case 0: { float mx = X(tome * 2) - 8; h.vx = 0; if (h.x < mx) { h.x = Math.Min(mx, h.x + dt * 92); dt1 = 0; if (h.Na != "aruku") { h.Do("aruku"); } } else { if (h.Na != "te") h.Do("te", 0); for (int k = 0; k < 2; k++) { int i = tome * 2 + k; if (kakT[i] < 0 && dt1 > .12f + k * .26f) { kakT[i] = 0; app.pg.Oto("oku", 5, .35f, (h.x / E.VW - .5f) * 1.4f, .24f); app.pg.Oto("koto1", ONTEI[i], .9f, (h.x / E.VW - .5f) * 1.2f, .26f); } } if (dt1 > .66f) { tome++; dt1 = 0; if (tome >= 5) { dan = 1; h.Fudan("matu"); h.Do("matu"); } } } break; }
                case 1: if (dt1 > .8f && dt1 - dt <= .8f) { h.Do("ojigi", 1.7f); app.pg.Oto("suzu", 0, .6f, 0, .2f); } if (dt1 > 3.1f) { dan = 2; dt1 = 0; n = 0; h.Fudan("hagu"); h.Do("hagu"); app.pg.Oto("kirari", -3, .5f, 0, 0); } break;
                case 2: Katari.Okuru(ref n, KOTOBA, "normal", dt, app.pg); if ((te.osu || te.kettei) && dt1 > .3f) { if (n < KOTOBA.Length) n = KOTOBA.Length; else { app.pg.Oto("erabu", 2, .7f, 0, 0); dan = 3; dt1 = 0; app.KaiwaOwari("kaesu"); hajime2 = true; } } break;
            }
        }
        static readonly int[] ONTEI = { 0, 3, 5, 7, 5, 7, 10, 12, 10, 12 };
        public override void Kaku()
        {
            Oku(); bs.Kaku(); float py = bs.OY + 104; for (int i = 0; i < N; i++) if (kakT[i] >= 0)
                {
                    float k = M.IO(kakT[i] / .28f), x = M.Lerp(h.x + 20, X(i) + 14, k), y = M.Lerp(h.y - 92, py, k) - M.Sin(k * M.PI) * 8, yu = M.Sin((kakT[i] - .28f) * 6.5f) * 3.4f * M.Exp(-Math.Max(0, kakT[i] - .28f) * 1.3f) * M.C1(k * 4 - 3); var s = E.Get("kase" + i % 5); for (int j = 0; j < 4; j++) { float a = j * 12, hh = j == 3 ? s.h - 36 : 12; E.Cut(E.fg, s, 0, a, s.w, hh, x - s.ax + M.Floor(yu * j * .33f + .5f), y - s.ay + a); } if (kakT[i] > .28f && kakT[i] < .5f && M.R() < .5f) tb.Kirari(x, y + 20, E.C(Iro5.USUI[1 + i % 5]), 12, 20);
                }
            h.Kaku(); if (dan >= 2)
            {
                // 黒い糸のひと束。両手で、胸の前に持つ（手は、糸の前に描く）
                float k = dan == 3 ? 1 : M.C1(dt1 / .5f), x = h.x + 4, y = M.Lerp(h.y - 96, h.y - 84, M.Back(k)); Tubu.Akari(E.fg, x, y + 18, 46, E.C(0xffd070, .30f * k)); E.D(E.Get("kase5"), x, y, E.C(0xffffff, M.C1(k * 3))); E.CutE(E.fg, h.Ima, -4, -86, 14, 17, h.x - 4, h.y - 86);
            }
            tb.Kaku(); if (dan >= 2) Katari.Kaku("normal", KOTOBA, n, dt1, dan == 3 ? 9 : dt1, t); Katari.Tobasu();
        }
    }

    /// <summary>縁側の朝。二つめのお守り、針箱、さいごの泡</summary>
    public sealed class Asa : Bamen
    {
        static readonly Ku[] HON = {
            new Ku("happy", "……できた。\nふたつ、おそろいです。"),
            new Ku("joy", "まっすぐ 縫えてる。\n……たぶん。"),
            new Ku("normal", "今日も わたしは、\n待ってる ほうです。"),
            new Ku("lead", "でも、いっしょに 行けるものが、\nひとつくらい あっても いいですよね。"),
            new Ku("joy", "……渡すまで、ないしょ。", "simau"),
            new Ku("", "", "neru"),
            new Ku("beni", "あっ、また 寝てる！", "beni"),
            new Ku("", "", "asa") };
        readonly Basho bs = new Basho("asa"); readonly Hono h = new Hono(); readonly Tubu tb = new Tubu(); int i = -1; float n, kuT, nuiT, simaT = -1, neruT = -1, beniT = -1, asaT = -1, owaT = -1, hanaT = -1; bool fuku, deta; Erabu er;
        public override void Hajime() { app.pg.Kyoku("asa", 2); Oku(); bs.ake = .66f; h.kaban = false; h.nuida = true; h.Fudan("suwaru"); h.Do("suwaru"); }
        void Oku() { bs.soko = 112; bs.cam = E.VW > E.VH ? -Math.Min(70, Math.Max(0, 0 - bs.OX)) : bs.OX - Math.Min(0, M.Floor(E.VW * .5f) - 270); } float X(float x) { return bs.OX - bs.cam + x; } float Y(float y) { return bs.OY + y; } float HY { get { return Y(266); } }
        void Tugi()
        {
            i++; if (i >= HON.Length) return; n = kuT = 0; var pg = app.pg; switch (HON[i].ev)
            {
                case "simau": simaT = 0; pg.Oto("oku", 7, .5f, .2f, .75f); pg.Oto("koto1", 0, .8f, .2f, .8f); pg.Oto("koto1", 7, .8f, .2f, .92f); break; case "neru": neruT = 0; h.Fudan("nemuru"); h.Do("nemuru"); pg.Kyoku("asa", 1); break;
                case "beni": beniT = 0; break; case "asa": asaT = 0; pg.Kyoku("asa", 3); pg.Oto("tori", 0, .8f, .6f, .3f); break;
            }
        }
        public override void Susumu(float dt, ref Te te)
        {
            Oku(); t += dt; kuT += dt; bs.Susumu(dt); h.x = X(318); h.y = HY; h.Susumu(dt); tb.Susumu(dt); if (simaT >= 0) simaT += dt; if (neruT >= 0) neruT += dt; if (beniT >= 0) beniT += dt; if (asaT >= 0) asaT += dt; bs.ake = M.Tikaku(bs.ake, asaT > 0 ? 1.25f : beniT > 0 ? .9f : .72f, .7f, dt); bool su = te.osu || te.kettei; var pg = app.pg;
            if (owaT >= 0) { owaT += dt; if (owaT > 1.4f) { if (er == null) { er = new Erabu(); er.Add("dai", app.oya ? "マップへ" : "題へ", true); } if (E.VW > E.VH) er.Tate(M.Floor(E.VW * .5f) + 162, KY + 12, 110, 26); else er.Tate(M.Floor(E.VW * .5f), KY + 62, 120, 26); if (er.Susumu(dt, ref te, pg) != null && !fuku) { fuku = true; app.Oeru(); } } return; }
            if (Katari.TobuOsu(te)) { pg.Oto("osu", 0, 1, 0, 0); if (neruT < 0) { neruT = 0; h.Fudan("nemuru"); h.Do("nemuru"); } if (beniT < 2) beniT = 2; if (asaT < 6) asaT = 6; simaT = 9; i = HON.Length - 1; hanaT = 9; h.Fudan("suwaru"); h.Do("suwaru"); bs.ake = 1; Owari(); return; }
            // はじめの数秒は、ことばなしで、糸を通す
            if (i < 0) { nuiT += dt; if (nuiT > .9f && nuiT - dt <= .9f) pg.Oto("nui", 0, .8f, .1f, 0); if (nuiT > 1.7f && nuiT - dt <= 1.7f) pg.Oto("nui", 2, .8f, .1f, 0); if (nuiT > 2.6f && nuiT - dt <= 2.6f) { pg.Oto("kirari", 0, 1, .2f, 0); for (int k = 0; k < 14; k++) tb.Kirari(OX2(1), HY - 122, E.C(0xffd0a0), 18, 40); } if (nuiT > 3.4f || su && nuiT > .6f) { nuiT = Math.Max(nuiT, 3); Tugi(); } return; }
            var d = HON[i]; if (d.ev == "neru") { if (neruT > 1.5f && neruT - dt <= 1.5f) pg.Oto("neiki", 0, .7f, 0, 0); if (neruT > 4.4f || su && neruT > 1.6f) Tugi(); return; }
            if (d.ev == "beni")
            {
                // 障子の向こうを、影が来る。すっと開く
                if (beniT < 1.9f) { kuT = 0; for (int k = 0; k < 3; k++) if (beniT > .25f + k * .34f && beniT - dt <= .25f + k * .34f) pg.Oto("asioto", k, .7f, -.5f, 0); if (beniT > 1.35f && beniT - dt <= 1.35f) pg.Oto("syouji", 0, 1, -.4f, 0); if (beniT > 1.4f && !deta) { deta = true; } return; }
                if (su && kuT > .5f && n >= d.ji.Length) { Tugi(); return; }
            }
            if (d.ev == "asa")
            {
                if (asaT > 1.5f && asaT - dt <= 1.5f) { pg.Oto("kirari", 7, .8f, .3f, 0); for (int k = 0; k < 8; k++) tb.Kirari(X(396), HY - 22, E.C(0xfff3b0), 10, 30); } if (asaT > 3.0f && hanaT < 0) { hanaT = 0; tb.Wa(HX2, HY2, E.C(0xffffff, .9f), .3f); for (int k = 0; k < 5; k++) tb.Kirari(HX2, HY2, E.C(0xdcf7ff), 4, 40); pg.Oto("hodoke", 12, .8f, 0, 0); } if (hanaT >= 0) hanaT += dt; if (hanaT > .35f && h.Na == "nemuru") { h.Fudan("suwaru"); h.Do("suwaru"); } if (asaT > 6.6f || su && asaT > 4.2f) Owari(); return;
            }
            Katari.Okuru(ref n, d.ji, d.kao, dt, pg); if (su && kuT > .12f) { if (n < d.ji.Length) n = d.ji.Length; else { pg.Oto("erabu", 2, .7f, 0, 0); Tugi(); } }
        }
        void Owari() { owaT = 0; app.Musunda(); }
        float OX2(int k) { return h.x + 66 + k * 38; } float HX2 { get { return h.x + 6 + HanaR * .8f; } } float HY2 { get { return HY - 66; } } float HanaR { get { return 4.5f + 3.6f * M.Sin(neruT * 1.7f - 1.2f); } } float KY { get { return E.VW > E.VH ? Math.Min(E.VH - 57, Y(303) + M.Floor((E.VH - 360) * .12f)) : 186; } }

        public override void Kaku()
        {
            Oku(); bs.Kaku(); float px = X(169), py = Y(92), ak = M.IO((beniT - 1.4f) / .32f); int hi = asaT > .6f ? 3 : asaT > 0 || beniT > 0 ? 2 : 1;
            // 障子。開く前は影、開いたら紅
            if (beniT > 0) { if (ak > 0) { E.Cut(E.fg, E.Get("oku"), 61 * (1 - ak), 0, 61 * ak, 152, px + 61 * (1 - ak), py); E.D(E.Get("beni"), X(200), Y(262) + (beniT < 1.75f ? 1 : 0)); } E.D(E.Get("shoji" + hi), px - 61 * ak, py); if (ak <= 0) { float k = M.C1(beniT / 1.25f), x = X(M.Lerp(138, 199, k)), y = Y(262) - M.Abs(M.Sin(k * M.PI * 3)) * 2; var b = E.Get("beni"); float x0 = X(108), l = Math.Max(0, x0 - (x - b.ax)), r = Math.Max(0, x - b.ax + b.w - X(230)); E.Cut(E.fg, b, l, 0, b.w - l - r, Y(244) - (y - b.ay), x - b.ax + l, y - b.ay, E.C(0x2a0c10, .42f * M.C1(beniT * 3))); } }
            // 針箱と、お守り
            bool simatta = simaT > .95f; E.Hako(X(396) - 22, HY + 1, 44, 3, E.C(0x05040f, .35f)); E.D(E.Get(simatta ? "hari0" : "hari1"), X(396), HY + 2, E.SIRO, 0, asaT > 1.5f && asaT < 1.9f ? (int)(150 * (1 - (asaT - 1.5f) / .4f)) : 0); h.Kaku();
            if (!simatta) for (int k = 0; k < 2; k++)
                {
                    float x = OX2(k), y = HY - 150 + M.Sin(t * 1.5f + k * 1.7f) * 2, a = 1, yu = M.Sin(t * 1.9f + k * 2.3f) * 1.5f; if (simaT > 0) { float q = M.IO((simaT - k * .12f) / .7f); x = M.Lerp(x, X(396), q); y = M.Lerp(y, HY - 62, q) - M.Sin(q * M.PI) * 16; a = 1 - M.C1((q - .82f) * 6); } if (k == 1 && nuiT < 2.6f) a = .28f + .2f * M.C1(nuiT / 2.6f); Tubu.Akari(E.fg, x, y + 30, 46, E.C(0xffb070, .24f * a)); E.D(E.Get("omamori"), x + yu, y + 33, E.C(0xffffff, a));
                }
            // 二つめに、赤い糸がかかっていく
            if (nuiT < 2.7f && nuiT > .5f) { float q = M.C1((nuiT - .5f) / 2.0f), x0 = 0, y0 = 0, cx = OX2(1), cy = HY - 122; for (int k = 0; k <= 40; k++) { float s = k / 40f; if (s > q) break; float a = s * 12.6f - 1.6f, r = 11 + 5 * M.Sin(s * 21), x = cx + M.Cos(a) * r, y = cy + 8 + M.Sin(a) * r * 1.5f; if (k > 0) { E.Sen(E.fg, x0, y0 + 1, x, y + 1, 3, E.C(0x3a0a18, .8f)); E.Sen(E.fg, x0, y0, x, y, 2, E.C(0xff5a5a)); } x0 = x; y0 = y; } E.D(E.Get("kira" + ((int)(t * 12) % 4)), x0, y0, E.SIRO, 200); E.Sen(E.fg, h.x + 14, HY - 34, x0, y0, 1, E.C(0xff7a6a, .7f)); }
            // 鼻ちょうちん。さいごの、ひとつの泡
            if (neruT > .6f && hanaT < 0) { float r = HanaR * M.C1((neruT - .6f) * 2); int n9 = (int)(r + .5f); if (n9 >= 2) E.D(E.Get("hana" + Math.Min(9, n9)), HX2, HY2); }
            // 朝の光が、縁側をわたっていく
            if (asaT > 0) { float a = M.IO(asaT / 2.2f), y0 = Y(34), y1 = Y(312); for (int k = 0; k < 6; k++) { float w = 22 + k * 37 % 30, x = X(690) - k * 92 + (1 - a) * 240 - a * 40 + M.Sin(t * .3f + k) * 5, x1 = x - (y1 - y0) * .72f; E.Sen(E.fg, x, y0, x1, y1, w + 12, E.C(0xffc880, .06f * a), 255); E.Sen(E.fg, x, y0, x1, y1, w, E.C(0xffd8a0, .10f * a), 255); } Tubu.Akari(E.hikari, E.VW, Y(40), 420, E.C(0x6a4a20, .55f * a)); Tubu.Akari(E.hikari, X(300), Y(290), 260, E.C(0x5a4018, .5f * a)); Tubu.Akari(E.hikari, X(560), Y(170), 250, E.C(0x8a6438, .8f * a)); if (M.R() < .16f * a) tb.Tama(M.R(0, E.VW), M.R(Y(60), HY), M.R(-5, 5), M.R(-6, 3), 0, 0xffe8b0, 2.4f); }
            tb.Kaku(); if (owaT >= 0) { Owarifuda(); return; } if (i >= 0 && HON[i].ji != "" && !(HON[i].ev == "beni" && beniT < 1.9f)) Katari.Kaku(HON[i].kao, HON[i].ji, n, kuT, i == 0 ? kuT : 9, t); Katari.Tobasu();
        }
        /// <summary>おしまいの札。題と、集めた星と貝。横の画面では、二人の上と下に分けて置く</summary>
        void Owarifuda()
        {
            bool yoko = E.VW > E.VH; float c = M.Floor(E.VW * .5f), a = M.C1(owaT / 1.2f), b = M.C1((owaT - .9f) * 2), ly = yoko ? Math.Max(5, Y(5) - M.Floor((E.VH - 360) * .2f)) : 66, x = yoko ? c - 222 : c - 150, y = KY; E.D(E.Get("daiji"), c, ly - M.Floor((1 - M.Out(a)) * 10), E.C(0xffffff, a)); if (b <= 0) return;
            int hs = 0, kai = 0; for (int k = 1; k <= App.MEN; k++) { for (int j = 0; j < 3; j++) hs += app.Hosi(k) >> j & 1; if (app.Kai(k)) kai++; } uint si = E.C(0xffffff, b), ji = E.C(0xfff6de, b), fu = E.C(0x0a0614, b); E.Mado(E.Get("mado_kaiwa"), x, y, 300, 50, 11, si);
            E.D(E.Get("hosi1"), x + 70, y + 16, si); E.Moji(12, x + 86, y + 10, hs + " / 36", ji, 9999, 0, fu); E.D(E.Get("suiji1"), x + 170, y + 16, si); E.Moji(12, x + 186, y + 10, kai + " / 12", ji, 9999, 0, fu); E.Naka(12, x + 150, y + 29, app.YoAku ? "夜ふけの 面が、ひらきました" : "貝が 十二 そろうと、夜ふけの 面が ひらきます", E.C(0xe0ccff, b), fu); if (er != null) er.Kaku(M.C1((owaT - 1.4f) * 3));
        }
    }
}
