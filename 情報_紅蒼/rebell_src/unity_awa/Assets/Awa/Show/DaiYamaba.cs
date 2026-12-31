// 泡の台で遊ぶ場面（4/4 山場）。12 面のとちゅう、布がぜんぶ巻き戻され、赤い目が、機械に道をまちがえさせる
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed partial class Dai
    {
        /// <summary>場面の一くだり。dare：k = 機械、h = ほのか。okure = ことばが出るまで、min = 先へ送れるまで（秒）、haya = 一秒に出る字の数（0 = いつもの速さ）</summary>
        struct Kudari { public char dare; public string kao, ji, koto; public float okure, min, haya; public Kudari(char dare, string kao, string ji, string koto, float okure = 0, float min = .3f, float haya = 0) { this.dare = dare; this.kao = kao; this.ji = ji; this.koto = koto; this.okure = okure; this.min = min; this.haya = haya > 0 ? haya : dare == 'k' ? 17 : 24; } }
        static readonly Kudari[] YAMA = {
            new Kudari('k', "surprise", "柄ガ 不揃イデス。", "tomaru", .5f, 1.2f),
            new Kudari('k', "worry", "スベテ、同ジ布ニ\n直シマス。", "maku", 1.25f, 4.5f),
            new Kudari('h', "worry", "", "sin", 0, 1.7f),
            new Kudari('h', "realize", "……ちがう 柄だから、\nだれが 織ったか、わかるんです。", ""),
            new Kudari('h', "surprise", "……はんぶん、こ。", "satou", 2.1f, 2.4f),
            new Kudari('k', "surprise", "進路、右。 ……左。\n……右。", "me", 2.0f, 4.4f, 6),
            new Kudari('k', "realize", "進路ヲ……\n見失イ、マシタ。", "mayou", .1f, 2.6f, 12),
            new Kudari('h', "lead", "……まっすぐなら、\nまちがえません。", "kaeru", 1.9f, 2.3f) };
        int yaI = -1, makuN; float yaT, yaN, satouT = -1;
        // 台いっぱいに降りてくる、機械の大きな姿（台の中の座標）
        float kiX, kiY = -200, kiMe, kiK, kiYami, meBT = -1, senBT = -1; int kiS = 2, gan; const float KIY = 84;

        void Yamaba(float dt, ref Te te)
        {
            hanasiMae = false; if (satouT >= 0) satouT += dt; if (yaI < 0) { if ((mati.Count > 0 || oti.Count > 0 || ito.Count > 0) && menT < 4) return; YamaTugi(); return; }
            var d = YAMA[yaI]; float mae = yaT; yaT += dt; if (yaT > d.okure) { float n0 = yaN; yaN += dt * d.haya; if ((int)n0 != (int)yaN && yaN < d.ji.Length && (int)yaN % 2 == 0) app.pg.Oto(d.dare == 'k' ? "kikaiji" : "moji", 0, .5f, 0, 0); if (mae <= d.okure && d.ji != "") { if (d.dare == 'k') { kik = d.ji; kikT = 0; kikL = 99; kikH = d.haya; } else { kao = d.kao; kaoT = 0; } } } YamaKoto(d.koto, mae, dt);
            kiK += bs.mawari * dt * 3.2f; if (meBT >= 0) meBT += dt; if (senBT >= 0) senBT += dt; if (te.yasumi || te.modoru || te.osu && te.x > E.VW - 74 && te.y < 30) { app.pg.Oto("osu", 0, 1, 0, 0); YamaOwari(); return; }
            if ((te.osu || te.kettei) && yaT > d.min) { if (yaN < d.ji.Length) { yaN = d.ji.Length; if (d.dare == 'k') kikT = 9; } else { app.pg.Oto("erabu", 2, .7f, 0, 0); YamaTugi(); } return; }
            if (yaT > Math.Max(d.min, d.ji == "" ? 0 : d.okure + d.ji.Length / 17f + 1.7f + d.ji.Length * .04f)) YamaTugi();
        }
        void YamaTugi() { yaI++; yaT = yaN = 0; kik = null; if (yaI >= YAMA.Length) { YamaOwari(); return; } var d = YAMA[yaI]; if (d.dare == 'k' && d.kao != kao) { kao = d.kao; kaoT = 0; } }
        bool Toki(float mae, float at) { return mae <= at && yaT > at; }
        void YamaKoto(string k, float mae, float dt)
        {
            switch (k)
            {
                case "tomaru": if (Toki(mae, 0)) { app.pg.Kyoku("", 0); app.pg.Oto("kikai2", 5, .8f, 0, 0); meS = 2; } bs.mawari = M.Tikaku(bs.mawari, 0, 3, dt); kiYami = M.Tikaku(kiYami, .25f, 2, dt); break;
                // 機械が、台いっぱいに降りてくる。残った泡も、織った布も、ぜんぶ巻き取られる
                case "maku":
                    if (Toki(mae, .05f)) { app.pg.Oto("kikai1", 0, 1, 0, 0); h.Do("odoroki", 3.2f); meS = 0; } { float q = M.C1((yaT - .05f) / 1.0f); kiY = M.Lerp(-190, KIY, q < 1 ? M.In(q) : 1) + (q >= 1 ? M.Sin((yaT - 1.05f) * 17) * 7 * M.Exp(-(yaT - 1.05f) * 5) : 0); } if (Toki(mae, 1.05f)) { app.pg.Oto("don", 0, 1, 0, 0); yure = 3; yureT = .28f; for (int i = 0; i < 9; i++) tb.Hibana(fx + 154 + M.R(-13, 13), fy + 6); }
                    if (Toki(mae, 1.3f)) { makuN = nuno.Count; app.pg.Oto("makizen", 0, 1, 0, 0); var l = new List<Masu>(); for (int r = 0; r < Ban.ROW; r++) for (int c = 0; c < Ban.Cols(r); c++) if (g.ban.k[r, c] != 0) l.Add(new Masu(r, c)); foreach (var p in l) { mati.Add(new Mati { m = p, iro = g.ban[p] == Ban.KANE ? 1 : g.ban[p], at = ck + M.R(.05f, 1.5f), saki = 1 }); g.ban[p] = 0; } }
                    if (yaT > 1.3f) { bs.mawari = yaT < 3.9f ? 5 : M.Tikaku(bs.mawari, 0, 9, dt); float q = M.C1((yaT - 1.35f) / 2.4f); q = q * q * (3 - 2 * q); int nokosu = (int)(makuN * (1 - q) + .5f); while (nuno.Count > nokosu) Modosu(nuno.Count % 2 == 0); kiX = M.Sin(yaT * 46) * 1.2f * M.C1((3.9f - yaT) * 3); if (Toki(mae, 3.95f)) app.pg.Oto("don", 0, .8f, 0, 0); }
                    bs.kurai = M.Tikaku(bs.kurai, yaT > 3.6f ? .42f : .12f, 2.4f, dt); kiYami = M.Tikaku(kiYami, yaT > 3.6f ? .62f : .3f, 2, dt); break;
                case "sin": if (Toki(mae, 0)) { h.Do("suwaru", 0); h.Fudan("suwaru"); app.pg.Oto("kikai2", -4, .5f, 0, 0); } bs.mawari = 0; kiX = 0; kiY = KIY; bs.kurai = M.Tikaku(bs.kurai, .50f, 2, dt); kiYami = M.Tikaku(kiYami, .70f, 2, dt); break;
                // 前にあげた黒糖の、もう半分が、足もとへころがってくる
                case "satou": if (Toki(mae, .2f)) { satouT = 0; app.pg.Oto("koron", 0, 1, -.6f, 0); } if (Toki(mae, 1.75f)) h.Do("kagamu", 0); break;
                // 暗がりの赤い目が、つぎつぎひらく。ほのかが見せられてきた「うその線」を、こんどは機械が見る
                case "me":
                    {
                        if (Toki(mae, .05f)) { h.Do("odoroki", 1.9f); h.Fudan("matu"); meBT = 0; bs.Mehiraku(true, "itazura"); } for (int i = 0; i < 6; i++) if (Toki(mae, .1f + i * .22f)) app.pg.Oto("me", i * 2 - 2, .7f, i % 2 == 0 ? -.5f : .5f, 0);
                        bs.aka = M.Tikaku(bs.aka, .75f, 3, dt); if (Toki(mae, 1.5f)) { senBT = 0; meT = 1; app.pg.Oto("kikai3", 0, 1, 0, 0); } kiYami = M.Tikaku(kiYami, .45f, 2, dt); int mu = yaT < 1.9f ? 0 : yaT < 3.0f ? 1 : yaT < 4.0f ? -1 : 1; if (yaT > 1.5f) { kiX = M.Tikaku(kiX, mu * 13, 3.4f, dt); kiMe = M.Tikaku(kiMe, mu, 9, dt); bs.mawari = kiMe * 3; }
                        if (Toki(mae, 2.0f) || Toki(mae, 3.05f) || Toki(mae, 4.05f)) app.pg.Oto("kikai3", mu * 3, .6f, mu * .5f, 0); break;
                    }
                // 右へ、左へ。わくにぶつかり、来た道も分からなくなって、上へもどっていく
                case "mayou":
                    {
                        if (Toki(mae, 0)) { kiS = 3; meT = 1; gan = 0; app.pg.Oto("kikai3", 5, 1, 0, 0); } float u = yaT * 5.2f; if (yaT < 2.5f) { kiX = 17 * M.Sin(u) * M.C1(yaT * 3); kiMe = M.Sin(u * 1.7f); if ((int)((u + M.PI * .5f) / M.PI) != gan) { gan = (int)((u + M.PI * .5f) / M.PI); float gx = fx + (gan % 2 == 1 ? 304 : 4); app.pg.Oto("tetu", gan, .9f, gan % 2 == 1 ? .4f : -.4f, 0); for (int i = 0; i < 2; i++) tb.Hibana(gx, fy + KIY - 34); yure = 1; yureT = .16f; } } else kiX = M.Tikaku(kiX, 0, 4, dt);
                        kiY = KIY - M.In((yaT - 2.3f) / 1.1f) * 300; if (Toki(mae, 2.35f)) app.pg.Oto("kikai1", 4, .8f, 0, 0); bs.mawari = M.Tikaku(bs.mawari, -4.6f, 3, dt); bs.aka = M.Tikaku(bs.aka, .35f, 2, dt); break;
                    }
                // 目のほうから、糸がもどってくる
                case "kaeru": if (Toki(mae, .05f)) { app.pg.Kyoku(uta, 4); makuN = 0; bs.Mehiraku(true, "niko"); h.Do("yorokobi", 1.4f); meS = 3; meT = 1; kiY = -300; senBT = -1; } bs.aka = M.Tikaku(bs.aka, 0, 3, dt); bs.kurai = M.Tikaku(bs.kurai, 0, 3, dt); kiYami = M.Tikaku(kiYami, 0, 3, dt); kutiK -= dt * 7; { int n = (int)(M.C1((yaT - .1f) / 2.0f) * (men.dan - 6)); while (nuno.Count < n) { int c = 1 + nuno.Count * 7 / 3 % 5; nuno.Add(c); oriT = 1; if (nuno.Count % 3 == 0) { float x = fx + 154 + M.R(-60, 60); ito.Add(new Ito { x0 = x, y0 = fy - 10, cx = (x + lx + 74) * .5f + M.R(-30, 30), cy = fy - M.R(40, 90), at = ck, dur = .5f, iro = c, saki = 2 }); } if (nuno.Count % 4 == 0) app.pg.Oto("ton", nuno.Count * 24f / men.dan, .8f, .5f, 0); } } break;
            }
        }
        void YamaOwari() { dan = 1; menT = hima = 0; meS = 3; kiY = -300; kiX = kiMe = kiYami = 0; meBT = senBT = -1; mati.Clear(); Array.Clear(g.ban.k, 0, g.ban.k.Length); bs.kurai = bs.aka = 0; bs.mawari = -1.2f; kik = null; satouT = -1; h.Fudan("matu"); h.Do("matu"); bs.Mehiraku(true, "niko"); ito.Clear(); app.pg.Kyoku(uta, 4); SaigoHajime(); }

        // 台の暗がりに ひらく赤い目（台の中の座標）と、目が見せる「うその線」の道すじ
        static readonly float[] MEB = { 26, 106, 282, 180, 62, 130, 280, 106, 34, 240, 246, 130, 24, 144, 224, 243, 28, 210, 284, 144, 84, 243, 280, 210, 60, 160, 274, 240, 26, 178, 248, 160, 134, 245, 176, 245 }; static readonly string[] MEBK = { "itazura", "naname", "maru", "itazura", "naname" };
        static readonly float[][] SENB = { new float[] { 302, 132, 190, 243 }, new float[] { 6, 126, 112, 243 }, new float[] { 302, 58, 40, 236 }, new float[] { 6, 64, 262, 236 }, new float[] { 302, 176, 6, 214 }, new float[] { 6, 170, 302, 208 } }; static readonly float[] SENBT = { .3f, 1.35f, 2.35f, 2.75f, 3.1f, 3.4f };
        void Nui(float x0, float y0, float[] p, float naga, float al)
        {
            float l = -M.Fr(t * 1.9f) * 14, pos = 0; for (int i = 0; i < p.Length; i += 2) { float ex = fx + p[i] - x0, ey = fy + p[i + 1] - y0, d = M.Sqrt(ex * ex + ey * ey); ex /= d; ey /= d; while (l < d) { float a = Math.Max(0, l), b = Math.Min(d, l + 7); if (pos + a > naga) return; if (b > a && pos + a > 30) { float yr = M.Sin(t * 9 + (pos + a) * .07f) * 1.4f; E.Sen(E.fg, x0 + ex * a + yr, y0 + ey * a + 1, x0 + ex * b + yr, y0 + ey * b + 1, 4, E.C(0x05040f, .5f * al)); E.Sen(E.fg, x0 + ex * a + yr, y0 + ey * a, x0 + ex * b + yr, y0 + ey * b, 2, E.C(0xff5a48, al)); } l += 14; } l -= d; pos += d; x0 = fx + p[i]; y0 = fy + p[i + 1]; }
        }
        /// <summary>台の中の、機械の大きな姿と、暗がりの目。台のわくの、うしろに描く</summary>
        void Ogata()
        {
            if (dan != 7) return; if (kiYami > .02f) E.Hako(fx, fy, 308, 252, E.C(0x04030c, kiYami)); float x = fx + 154 + M.Floor(kiX + .5f), y = fy + M.Floor(kiY + .5f); float aka = M.C1(meBT * .8f) * (kiS == 3 ? .4f : 1);
            if (meBT >= 0)
            {
                if (yaI >= 0 && YAMA[yaI].koto == "kaeru") aka *= 1 - M.C1(yaT * 2); E.Hako(fx, fy, 308, 252, E.C(0x7a0a18, .22f * aka)); int n = MEB.Length / 2; for (int i = 0; i < n; i++) { float k = meBT - i * .075f; if (k <= 0) continue; bool niko = yaI >= 0 && YAMA[yaI].koto == "kaeru"; string s = k < .12f ? "hoso" : niko ? "niko" : M.Fr(t * .23f + i * .37f) > .965f ? "hoso" : MEBK[i % 5]; float X = fx + MEB[i * 2], Y = fy + MEB[i * 2 + 1] + (niko ? M.Sin(t * 5 + i) : 0), a = niko ? 1 - M.C1((yaT - 1.4f) * 2) : 1; if (a <= 0) continue; Tubu.Akari(E.fg, X, Y, 24, E.C(0xd8242a, .45f * a)); E.D(E.Get("me_" + s), X, Y, E.C(0xffffff, a), 40); }
            }
            if (y < fy - 150) return; int c = kiS == 3 ? 0x5cffa0 : 0xff3030; float dim = yaI >= 0 && (YAMA[yaI].koto == "sin" || YAMA[yaI].koto == "" || YAMA[yaI].koto == "satou") ? .5f + .12f * M.Sin(t * 2.2f) : 1;
            // 光の帯：機械が見ている向き
            if (senBT > 0) { float mk = kiMe * 1.05f; for (int i = -5; i <= 5; i++) { float a = mk + i * .055f; E.Sen(E.fg, x, y, x + M.Sin(a) * 250, y + M.Cos(a) * 190, 16, E.C(c, .030f * M.C1(senBT * 2)), 255); } }
            for (float q = y - 84; q > fy - 30; q -= 30) E.Cut(E.fg, E.Get("kikai"), 100, 0, 32, 30, x - 16, q - 30); int f = (int)((kiK % 3 + 3) % 3); for (int g = -1; g <= 1; g += 2) E.D(E.Get("dou" + (g < 0 ? f : 2 - f)), x + g * 116, y - 34); E.D(E.Get("kikai"), x, y); E.D(E.Get("kmo0"), x, y); E.D(E.Get("kmo" + kiS), x + M.Floor(kiMe * 4 + .5f), y, E.Mix(0x3a2440, 0xffffff, dim), 0, (int)(meT * 90)); Tubu.Akari(E.fg, x, y, 58 + meT * 16, E.C(c, .30f * dim)); if (kiYami > .3f && dim < 1) { E.D(E.Get("kikai"), x, y, E.C(0x04030c, .38f * M.C1((kiYami - .3f) * 3))); Tubu.Akari(E.fg, x, y, 30, E.C(c, .22f * dim)); }
            if (senBT >= 0) for (int i = 0; i < SENB.Length; i++) { float k = senBT - SENBT[i]; if (k > 0) Nui(x + M.Floor(kiMe * 4), y, SENB[i], k * 620, kiS == 3 ? M.C1((2.6f - yaT) * 2) : 1); }
        }

        /// <summary>場面の中の、ほのかのことば。遊びの時より、大きい字で</summary>
        void YamaKotoba()
        {
            if (dan != 7 || yaI < 0) return; var d = YAMA[yaI]; if (d.dare != 'h' || d.ji == "" || yaT < d.okure) return; string s = d.ji; float w = E.Haba(16, s) + 34, hh = 2 * 22 + 14, x = tate ? E.VW * .5f - w * .5f : ix, y = tate ? E.VH - hh - 20 : E.VH - hh - 22 - Math.Max(0, (E.VH - 360) * .5f), o = (1 - M.Back((yaT - d.okure) * 6)) * 6; if (s.IndexOf('\n') < 0) { hh -= 22; y += 11; } E.Mado(E.Get("mado_fuki"), x, y + o, w, hh, 8); if (!tate) Sippo(x, y + o + 12, 1); E.Moji(16, x + 17, y + o + 8, s, E.C(0x2c1326), (int)yaN, 22);
            if (yaN >= s.Length) E.D(E.Get("ito0_" + ((int)(t * 8) & 3)), x + w - 13, y + o + hh - 11 - M.Abs(M.Sin(t * 4)) * 3);
        }
        /// <summary>ころがってくる、黒糖の半分</summary>
        void SatouHanbun() { YamaKotoba(); if (satouT < 0) return; float k = M.C1(satouT / 1.5f), e = M.Out(k), x = M.Lerp(-16, h.x + 24, e), y = h.y - 5 - M.Abs(M.Sin(k * 11)) * 9 * (1 - k); E.Hako(x - 6, h.y - 1, 12, 2, E.C(0x05040f, .4f)); E.X(E.Get("satouh"), x, y, 1, 1, k < 1 ? M.Floor((e - 1) * 14 / .785f) * .785f : 0); if (k >= 1) Tubu.Akari(E.fg, x, y, 20, E.C(0xffd070, .35f + .15f * M.Sin(t * 4))); }
    }
}
