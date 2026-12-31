// 泡の台で遊ぶ場面（1/4 進める）。決まりは Rules/Shoubu.cs。ここは、見せ方と操作だけ
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed partial class Dai : Bamen
    {
        public readonly Men men; public readonly Shoubu g; public readonly Basho bs; public readonly bool tasuke, yofuke; readonly bool midasi; readonly Hono h = new Hono(); readonly Tubu tb = new Tubu();
        int dan;        // 0 はじまり、1 遊び、2 織りあがり待ち、3 織りあがり、4 結果、5 しくじり、6 しくじりの札、7 巻き取り機の場面
        float dt0, ck, ang, angV, yure, yureT, yureAt = -1, tl = -1, okuri = 1, kago = 1, kaeT = 1, hiki, waK, waV, oriT, tonAt, tenV, menT, hima, kiT, sinT, doroK; bool hajimete = true, doroMae, doroTukatta, kaneMita; int tamaIro, chi; Michi mi, mihon; float mihonA = 9; Erabu er; bool yasumi; string kekka, satosi;
        readonly float[,] jx = new float[Ban.ROW, Ban.COL], jy = new float[Ban.ROW, Ban.COL], jvx = new float[Ban.ROW, Ban.COL], jvy = new float[Ban.ROW, Ban.COL];
        struct Mati { public Masu m; public int iro, i; public float at; public byte saki; } readonly List<Mati> mati = new List<Mati>();
        struct Some { public Masu m; public int iro; public float at; } readonly List<Some> some = new List<Some>();          // 泥で染まる前の色
        struct Oti { public float x, y, vx, vy, at, r; public int iro, ito, dan; public bool on; } readonly List<Oti> oti = new List<Oti>();      // dan = 潮といっしょに動く段（-1 = 動かない）
        struct Ito { public float x0, y0, cx, cy, at, dur; public int iro; public byte saki; } readonly List<Ito> ito = new List<Ito>();      // saki = 0 織り機へ（一段ふえる）、1 機械の目へ、2 織り機へ（見せるだけ）
        struct Yobi { public Sp s; public float x, y, at, life; public string n, set; } readonly List<Yobi> yobi = new List<Yobi>();
        struct Ten2 { public float x, y, t; public string s; public int iro; } readonly List<Ten2> tens = new List<Ten2>();
        struct Sina { public float x, y, at; public int v, saki; public bool matu; } readonly List<Sina> sina = new List<Sina>();      // saki = 黒糖をもらう目の組（-1 = みんな）
        readonly List<int> nuno = new List<int>(); int kari; string iu, iuMoto; float iuW, iuT = 99, iuL; string kao; float kaoT = 99; readonly float[] nikoT = { -1, -1, -1 }; float fx, fy, px, py, lx, ly, sx, sy, sw, wx, wy, bx, by, nx, ny, ix, iy, iw, ox, oy; bool tate;
        static Sp[] tama, kuruma, hi; static Sp[,] maru, itoS; readonly Sp[] nunoS = new Sp[7]; readonly Sp waku, ji, hataB, hataF, soA, soB, osa, tateS, zabu, kagoB, kagoF; readonly string uta;

        /// <summary>tugikara = 巻き戻しの所から（12 面のやりなおし）、mou = やりなおし（はじめの見出しを出さない）</summary>
        public Dai(Men m, bool tasuke, bool yofuke = false, bool tugikara = false, bool mou = false)
        {
            men = m; this.tasuke = tasuke; this.yofuke = yofuke; midasi = !mou; g = new Shoubu(m, tasuke, yofuke); bs = new Basho(m.basho); uta = m.kikai ? "kikai" : m.basho; waku = E.Get("dai"); ji = E.Get("dai_ji"); hataB = E.Get("hata_b"); hataF = E.Get("hata_f"); soA = E.Get("soko_a"); soB = E.Get("soko_b"); osa = E.Get("osa"); tateS = E.Get("tate"); zabu = E.Get("zabuton"); kagoB = E.Get("kago_b"); kagoF = E.Get("kago_f");
            if (tama == null) { tama = new Sp[10]; tama[Ban.SUIJI] = E.Get("tama_suiji"); tama[Ban.SATOU] = E.Get("tama_satou"); tama[Ban.KANE] = E.Get("tama_kane"); kuruma = E.Retu("kuruma", 6); hi = E.Retu("hi", 53); maru = new Sp[10, 4]; itoS = new Sp[10, 4]; for (int i = 1; i <= 6; i++) { tama[i] = E.Get("tama" + (i - 1)); for (int k = 0; k < 4; k++) { maru[i, k] = E.Get("maru" + (i - 1) + "_" + k); itoS[i, k] = E.Get("ito" + (i - 1) + "_" + k); } } for (int k = 0; k < 4; k++) maru[Ban.KANE, k] = E.Get("maru6_" + k); }
            for (int i = 1; i <= 6; i++) if (i < 6 || E.S.ContainsKey("nuno_" + m.gara + "5")) nunoS[i] = E.Get("nuno_" + m.gara + (i - 1)); h.kaban = true; bs.kase = m.no <= 3 ? m.no - 1 : 3; bs.ake = Ake; if (m.sio != null) foreach (int r in m.sio) sioR[r] = true; if (tugikara) { g.Tugikara(); nuno.AddRange(g.nuno); bs.mawari = 2.4f; }
        }
        /// <summary>夜明けの近さ。荷あげ場では、面が進むほど、空が明るむ</summary>
        float Ake { get { return men.no == 11 ? .16f : men.no == 12 ? .30f : 0; } }
        public override void Hajime() { app.pg.Kyoku(uta, 1); }

        // ---- 置き場所。横の画面と、縦の画面 ----
        void Narabe()
        {
            tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f);
            if (!tate) { float b = M.Floor((E.VH - 360) * .5f), sou = Math.Min(26, (E.VW - 640) * .22f); fx = c - 154; fy = b + 24; lx = c + 170 + sou; ly = b + 84; sx = c - 314 - sou; sy = b + 6; sw = 146; h.x = c - 272 - sou; h.y = b + 353; ix = h.x + 29; iy = b + 284; iw = c - 95 - ix; }
            else { float k = men.kikai ? 9 : 0; fx = c - 154; fy = E.VH - 414; lx = c + 26; ly = fy - 278 - k; sx = c - 176; sy = 6; sw = 196; h.x = c - 116; h.y = fy - 15 - k; ix = c - 174; iy = E.VH - 70; iw = 348; } bs.dai = tate; bs.daiY = fy - 16;
            px = fx + Shoubu.SX; py = fy + Shoubu.SY; wx = px + 58; wy = py + 3; bx = px - 60; by = py + 10; nx = px + 116; ny = py - 20; ox = tate ? px - 126 : px - 110; oy = tate ? by + 8 : py + 20;
        }
        public override void Kawaru(float w0, float h0)
        {
            float x0 = fx, y0 = fy, lx0 = lx, ly0 = ly; Narabe(); float dx = fx - x0, dy = fy - y0; if (iuMoto != null && iuW != iw) { iuW = iw; iu = Moji.Oru(12, iuMoto, iw - 22); }
            for (int i = 0; i < yobi.Count; i++) { var q = yobi[i]; q.x += dx; q.y += dy; yobi[i] = q; } for (int i = 0; i < tens.Count; i++) { var q = tens[i]; q.x += dx; q.y += dy; tens[i] = q; } for (int i = 0; i < oti.Count; i++) { var q = oti[i]; q.x += dx; q.y += dy; oti[i] = q; } for (int i = 0; i < sina.Count; i++) { var q = sina[i]; q.x += dx; q.y += dy; sina[i] = q; } for (int i = 0; i < ito.Count; i++) { var q = ito[i]; float hx = lx - lx0, hy = ly - ly0; q.x0 += q.saki == 1 ? hx : dx; q.y0 += q.saki == 1 ? hy : dy; q.cx += (dx + hx) * .5f; q.cy += (dy + hy) * .5f; ito[i] = q; }
        }
        float GX(Masu m) { return fx + Ban.X(m.r, m.c); }
        float GY(Masu m) { return fy + Ban.Y(m.r) + g.ban.oy; }

        public void Iu(string s, float nagasa = 3f, string hyoujou = null) { iuMoto = s; iuW = iw; iu = Moji.Oru(12, s, iw - 22); iuT = 0; iuL = nagasa; if (hyoujou != null) { kao = hyoujou; kaoT = 0; } }
        void Yobu(string s, float x, float y, float life = 1.2f, string n = null, string set = "dA", float at = 0)
        {
            if (at <= 0) at = ck; foreach (var q in yobi) if (M.Abs(q.y - y) < 60 && q.at < at + life && at < q.at + q.life) y = q.y + (q.n != null ? 68 : 44);     // 同時に出る時は、下へずらす
            yobi.Add(new Yobi { s = E.Get(s), x = x, y = y, life = life, n = n, set = set, at = at });
        }

        // ---- 進める ----
        public override void Susumu(float dt, ref Te te)
        {
            Narabe(); dt0 = dt; t += dt; bs.Susumu(dt); if (mihonAsobi) MihonSusumu(dt, ref te);
            if (yasumi) { YasumiSusumu(dt, ref te); return; }
            if (te.yasumi && dan < 4 || te.osu && te.x > E.VW - 34 && te.y < 30 && dan < 4) { Yasumu(); return; }
            ck += dt; h.Susumu(dt); tb.Susumu(dt); menT += dt; iuT += dt; kaoT += dt; kiT += dt; kikT += dt; saigoT += dt; meT = Math.Max(0, meT - dt * 3); kaeT = Math.Min(1, kaeT + dt / .2f); kago = Math.Min(1, kago + dt / .24f); hiki = M.Tikaku(hiki, 0, 12, dt); oriT = Math.Max(0, oriT - dt * 7); yureT = Math.Max(0, yureT - dt); waV = M.Tikaku(waV, .4f, 3, dt); waK += waV * dt; doroK = M.Clamp(doroK + (g.doroTe ? dt : -dt) / .2f, 0, 1); tenV = tenV + (g.ten - tenV) * (1 - M.Exp(-9 * dt)); if (g.ten - tenV < 1) tenV = g.ten;
            bs.aka = M.Tikaku(bs.aka, (g.Uso || g.Kesu) && dan == 1 && g.ki < 3 ? 1 : 0, 5, dt); if (okuri < 1) { okuri += dt / .22f; if (okuri >= 1) { okuri = 1; app.pg.Oto("oku", 0, .5f, 0, 0); } } if (men.basho == "fune") bs.ake = M.Tikaku(bs.ake, men.kikai && (dan == 2 || dan == 3 || dan == 4) ? .92f : Ake, .8f, dt);
            Bane(dt); Hodokeru(); Otiru(dt); Nagareru(); for (int i = 0; i < tens.Count; i++) { var q = tens[i]; q.t += dt; tens[i] = q; if (q.t > .9f) tens.RemoveAt(i--); } for (int i = 0; i < yobi.Count; i++) if (ck - yobi[i].at > yobi[i].life) yobi.RemoveAt(i--); for (int i = 0; i < some.Count; i++) if (ck > some[i].at) { var q = some[i]; some.RemoveAt(i--); tb.Doro(GX(q.m), GY(q.m), 5); }
            if (men.sio != null) sioK += dt * (sioMv != 0 && ck > sioAt ? 220 * sioMv : (g.sioN == 1 ? 46 : 22) * g.SioMuki); if (sioMv != 0) { if (ck > sioAt + SIOT) sioMv = 0; else if (ck > sioAt) foreach (int r in men.sio) if (M.R() < dt * 46) tb.Tama(fx + M.R(6, 302), fy + Ban.Y(r) + M.R(-10, 10), sioMv * M.R(60, 150), M.R(-16, 4), 0, 0xbfeaff, .3f); }
            for (int i = 0; i < sina.Count; i++) if (!sina[i].matu && ck - sina[i].at > .9f) { var s = sina[i]; sina.RemoveAt(i--); if (s.v == Ban.SUIJI) { kiT = 0; app.pg.Oto("hosi", 5, .8f, 0, 0); tb.Wa(sx + sw - 16, sy + 44, E.C(0xffe27a)); } else { bs.Mehiraku(true, "niko", 99, s.saki); app.pg.Oto("ton", 14, .7f, -.4f, 0); app.pg.Oto("ton", 17, .7f, -.4f, .14f); if (men.neru > 90) nikoT[s.saki + 1] = 2.8f; } }
            for (int i = 0; i < 3; i++) if (nikoT[i] > 0 && (nikoT[i] -= dt) <= 0) bs.Mehiraku(false, "niko", 99, i - 1);
            if (M.R() < dt * .35f && !tate && men.basho != "fune") tb.Ha(M.R(0, E.VW), -6);
            switch (dan)
            {
                case 0:
                    {
                        float hj = midasi && !mihonAsobi ? 2.7f : .5f; bool su = te.osu || te.kettei; if (menT < hj - .2f) { if (su && menT > .4f) { menT = hj - .16f; app.pg.Oto("erabu", 2, .7f, 0, 0); } if (midasi && menT > .3f && menT - dt <= .3f) app.pg.Oto("fuda", 0, .7f, 0, 0); break; }
                        if (menT > hj && menT - dt <= hj) { Yobu("k_hajime", fx + 154, fy + 150, 1.15f); app.pg.Oto("hajime", 0, 1, 0, 0); } if (menT > hj + .85f || menT > hj + .02f && su) { dan = 1; menT = 0; Kakegoe(); } break;
                    }
                case 1: KikaiSusumu(dt); if (dan != 1) break; if (g.matu) SatouSusumu(dt, ref te); else Neraru(dt, ref te); break;
                case 2: if (ito.Count == 0 && oti.Count == 0 && mati.Count == 0 && menT > .3f) { if (!nokoH) { nokoH = true; if (NokoriHodoku()) break; } if (nuno.Count < men.dan) { nuno.Add(1 + nuno.Count / 3 % 5); oriT = 1; if (nuno.Count % 3 == 0) app.pg.Oto("ton", nuno.Count * 24f / men.dan, .7f, .5f, 0); break; } dan = 3; menT = 0; app.pg.Oto("kati", 0, 1, 0, 0); app.pg.Kyoku("", 0); Yobu("k_agari", fx + 154, fy + 116, 2.3f); h.Do("banzai"); kao = "happy"; kaoT = 0; yureT = 0; for (int i = 0; i < 26; i++) tb.Kirari(lx + 22 + M.R() * 104, ly + 104 + M.R() * 132, E.C(0xfff3b0), 4, 30); if (men.kikai) { bs.mawari = 0; app.pg.Oto("kikai2", 0, 1, 0, 0); } } break;
                case 3: if (M.R() < dt * 26) tb.Kirari(lx + 22 + M.R() * 104, ly + 104 + M.R() * 132, E.C(Iro5.USUI[1 + M.Ri(5)]), 3, 20); if (menT > (men.kikai ? 3.6f : 2.4f) || menT > 1f && (te.osu || te.kettei)) { dan = 4; menT = 0; app.Kekka(this); er = new Erabu(); er.Add("tugi", "つぎへ", true).Add("mou", "もう一回"); } break;
                case 4: { Kekkaban(out float kx, out float ky, out float kw, out float kh); er.Yoko(kx + kw * .5f, ky + kh - 38, Math.Min(130, (kw - 50) * .5f)); for (int i = 0; i < 3; i++) if (menT > .5f + i * .32f && menT - dt <= .5f + i * .32f && g.Hosi(i)) app.pg.Oto("hosi", i * 4, 1, 0, 0); if (Hanamaru && menT > HANA_T + .2f && menT - dt <= HANA_T + .2f) { app.pg.Oto("hana", 0, 1, 0, 0); } if (menT < .3f) break; var r = er.Susumu(dt, ref te, app.pg); if (r == "tugi") app.Tugi(this); else if (r == "mou") app.Mou(this, false); } break;
                case 5: if (menT > 1.1f) { dan = 6; menT = 0; er = new Erabu(); er.Add("mou", men.kikai && g.ki >= 2 ? "巻き戻しの 所から" : "もう一回", true); if (app.sippai >= 2 || tasuke) er.Add("tasuke", "てつだって もらう"); if (men.kikai && g.ki >= 2) er.Add("hajime", "はじめから"); er.Add("yame", "題へ もどる"); } break;
                case 6: { er.Tate(fx + 154, fy + 164, 190, 26, 7); var r = er.Susumu(dt, ref te, app.pg); if (r == "mou") app.Mou(this, false, men.kikai && g.ki >= 2); else if (r == "hajime") app.Mou(this, false); else if (r == "tasuke") app.Mou(this, true, men.kikai && g.ki >= 2); else if (r == "yame") app.Dai(); } break;
                case 7: Yamaba(dt, ref te); break;
            }
        }
        bool nokoH;
        /// <summary>織りあがったら、台に残った泡も、つづけてほどける。とりのこした貝だけは、そのまま残る</summary>
        bool NokoriHodoku()
        {
            var l = new List<Masu>(); for (int r = Ban.ROW - 1; r >= 0; r--) for (int c = 0; c < Ban.Cols(r); c++) { int v = g.ban.k[r, c]; if (v == 0 || v == Ban.SUIJI || v == Ban.SATOU) continue; l.Add(new Masu(r, r % 2 == 0 ? c : Ban.Cols(r) - 1 - c)); } if (l.Count == 0) return false; float ma = Math.Min(.05f, 1.3f / l.Count); int k = 0;
            foreach (var p in l) { int v = g.ban[p]; if (v == 0 || v == Ban.SUIJI || v == Ban.SATOU) continue; float at = ck + .05f + k * ma; if (v == Ban.KANE) oti.Add(new Oti { x = GX(p), y = GY(p), iro = v, ito = p.r * 3 + p.c, dan = -1, at = at, vx = M.R(-26, 26), vy = M.R(-60, -20) }); else { mati.Add(new Mati { m = p, iro = v, i = k, at = at }); if (k % 2 == 0) app.pg.Oto("hodoke", k * 18f / l.Count, .8f, (GX(p) - px) / 220, at - ck); } k++; g.ban[p] = 0; }
            return true;
        }
        static readonly string[] KAKEGOE = { "", "ねらって、はなす。 ……たぶん、それだけです。", "壁に ぽんっ……って、できるかな。", "つけねを ほどいたら…… ぜんぶ、落ちませんか？", "……だれか、見てます？", "右に 行きたい時は…… 左、左……。", "黒糖が、ふたつ。 けんかに なりませんね。", "みっつ 数えると、 潮が ひとつ 動くんです。", "泥は、二回ぶんだけ。 だいじに 使います。", "潮が 先か、泥が 先か……。", "封じ具は、色じゃ ほどけないみたい。", "目も、潮も、泥も……。 みんな、いますね。", "……布、守らなきゃ。" };
        void Kakegoe() { if (tasuke) Iu("線、のばして もらいました。 ……えへへ。", 3); else if (men.kikai && g.ki >= 2) Iu("こんどは、まとめて 落とします。", 3, "cheer"); else Iu(KAKEGOE[men.no], 4); }

        void Neraru(float dt, ref Te te)
        {
            hima += dt; if (te.ugoku || te.ima || te.osu || te.hidari || te.migiKey) hima = 0; if (hima > 14 && h.Na == "matu") h.Do("neru", 0); else if (hima < 1 && h.Na == "neru") { h.Do("odoroki", .6f); h.Fudan("matu"); }
            // ねらい
            float dx = te.x - px, dy = te.y - py; bool okeru = dy < -4 || !te.yubi && dy < 14; if (te.ugoku || te.osu || te.ima) { if (okeru) { float a = M.Atan2(dx, Math.Max(4, -dy)); ang = M.Clamp(a, -1.36f, 1.36f); } angV = 0; }
            if (te.juji != 0) { angV = M.Clamp(angV + te.juji * dt * 4.2f, -1.5f, 1.5f); ang = M.Clamp(ang + angV * dt, -1.36f, 1.36f); } else angV = 0;
            bool tuboN = men.doro > 0 && M.Abs(te.x - ox) < 25 && te.y > oy - 24 && te.y < oy + 20, kagoN = te.x > bx - 34 && te.x < bx + 34 && te.y > by - 20 && te.y < by + 26;
            if (men.doro > 0 && te.doro || te.osu && tuboN) { DoroMotu(); if (tuboN) hanasiMae = false; return; }
            if (te.kaeru || te.doro || te.migi || te.osu && kagoN) { Kaeru(); if (kagoN) hanasiMae = false; return; }
            if (te.osu) hanasiMae = true; bool utu = te.kettei || (te.yubi ? te.hanasu && hanasiMae && okeru : te.osu && okeru); if (te.hanasu) hanasiMae = false; if (utu) { if (Hima) Utu(); else if (tl < 0 && kiT >= sinT) yoyaku = .3f; } else if (yoyaku > 0) { yoyaku -= dt; if (Hima) { yoyaku = 0; Utu(); } }      // まだ撃てない時に押したら、少しの間おぼえておく
            // 飛んでいる玉
            if (tl >= 0)
            {
                float mae = tl; tl += dt * 690; int kabe = 0; float l = 0; for (int i = 1; i < mi.xs.Count; i++) { float ex = mi.xs[i] - mi.xs[i - 1], ey = mi.ys[i] - mi.ys[i - 1]; l += M.Sqrt(ex * ex + ey * ey); if (l > mae && l <= tl && i < mi.xs.Count - 1) { kabe++; tb.Kirari(fx + mi.xs[i], fy + mi.ys[i], E.SIRO, 2, 40); app.pg.Oto("hane", i * 2, .8f, (mi.xs[i] - 154) / 200, 0); } }
                float x, y; Basyo(tl, out x, out y); if (M.R() < .8f) tb.Tama(fx + x, fy + y, M.R(-14, 14), M.R(-14, 14), 0, Iro5.AKA[tamaIro], .3f); if (tl >= l) { tl = -1; Tuku(); }
            }
        }
        bool hanasiMae; float yoyaku;
        void Basyo(float l, out float x, out float y) { x = mi.xs[0]; y = mi.ys[0]; for (int i = 1; i < mi.xs.Count; i++) { float ex = mi.xs[i] - mi.xs[i - 1], ey = mi.ys[i] - mi.ys[i - 1], d = M.Sqrt(ex * ex + ey * ey); if (l <= d || i == mi.xs.Count - 1) { float k = d > 0 ? M.C1(l / d) : 1; x = mi.xs[i - 1] + ex * k; y = mi.ys[i - 1] + ey * k; return; } l -= d; } }
        bool TeAki { get { return dan == 1 && tl < 0 && okuri >= 1 && kaeT >= 1 && (doroK <= 0 || doroK >= 1); } }

        void Utu()
        {
            if (!Hima) return; var m = g.Tadoru(ang); if (!m.ok) { app.pg.Oto("dame", 0, .6f, 0, 0); return; }
            mi = m; tl = 0; tamaIro = g.Te; hiki = 7; waV = 26; hajimete = false; if (g.doroTe) doroTukatta = true; if (g.ki == 4) Iu("……たぶん、まっすぐです！", 3, "cheer"); h.Do("utu", .34f); app.pg.Oto("utu", g.doroTe ? -5 : 0, 1, 0, 0); tb.Kemuri(px, py + 4); tb.Hikari(px, py, .8f, Iro5.NAKA[tamaIro], .25f, .7f);
        }

        /// <summary>止まった。決まりを進めて、見せ方の予定を立てる</summary>
        void Tuku()
        {
            int mae = g.renzoku; bool dr = g.doroTe, kane = false; for (int i = 0; i < 6; i++) kane |= g.ban[Ban.Tonari(mi.to.r, mi.to.c, i)] == Ban.KANE; int n0 = g.neru[0], n1 = g.neru[1]; var u = g.Tomaru(mi); float x = GX(u.at), y = GY(u.at); okuri = 0; doroMae = dr; if (dr) doroK = 0; else kago = 0; mihonA = 99; Yurasu(x, y, 62); float t0 = ck + .075f, t1 = ck + .06f;
            if (dr)
            {
                tb.Doro(x, y, 14); app.pg.Oto("doro", 0, 1, (x - px) / 220, 0); for (int i = 0; i < u.some.Count; i++) some.Add(new Some { m = u.some[i], iro = u.someIro[i], at = ck + .07f + i * .045f }); t0 = ck + .42f; t1 = ck + .4f;
                if (u.some.Count >= 3) Iu("染まった……！ おばあちゃんの 黒です。", 2.8f, "happy"); else if (u.hodoke.Count == 0) Iu("……あれ？ あんまり、染まらなかった。", 2.4f);
            }
            if (u.hodoke.Count == 0)
            {
                if (kane) { app.pg.Oto("kane", 0, .8f, (x - px) / 220, 0); if (!kaneMita && !dr) { kaneMita = true; Iu("かたい……。 ささえの 泡を ほどけば、落ちるかも。", 3.4f, "puzzled"); } }
                if (!dr) { app.pg.Oto("tuku", tamaIro, .9f, (x - px) / 220, 0); chi++; if (g.ban.Soko() > 200 && !men.kikai) { Iu("わっ、もう いっぱい……！", 2.4f, "worry"); h.Do("odoroki", 1.1f); } else if (chi == 3) { h.Do("kangae", 2); Iu("うーん…… まちがえました？", 2.6f); } }
            }
            else
            {
                chi = 0; int n = u.hodoke.Count; float ma = n > 9 ? .038f : .055f; app.pg.Oto("tuku", tamaIro, .5f, (x - px) / 220, 0);
                for (int i = 0; i < n; i++) { mati.Add(new Mati { m = u.hodoke[i], iro = u.hodokeIro[i], i = i, at = t0 + i * ma }); app.pg.Oto("hodoke", i + Math.Min(4, mae) * 2, 1, (GX(u.hodoke[i]) - px) / 220, t0 - ck + i * ma); }
                t1 = t0 + n * ma + .05f; int o = u.oti.Count; Otosu(u.oti, u.otiIro, t1, false); if (o >= 4) { yure = o >= 9 ? 3 : 2; yureAt = t1 + .75f; } else if (u.ten > 0) h.Do("yorokobi", 1.0f); if (g.renzoku >= 3 && o < 4) { Iu(g.renzoku + "回 つづけて、ほどけました！", 2.2f, "joy"); }
                tens.Add(new Ten2 { x = x, y = y - 14, s = u.ten.ToString(), iro = u.iro, t = -.12f }); if (men.kikai && g.ki < 3) app.pg.Oto("osi", 0, .7f, 0, t1 - ck);
            }
            // 潮：ほどけ終わってから、流れの段が動く
            if (u.sioMuki != 0)
            {
                sioMv = u.sioMuki; sioAt = Math.Max(ck + .14f, t1 + .03f); app.pg.Oto("sio", 0, 1, sioMv * .5f, sioAt - ck - .05f); int o = u.sioOti.Count; Otosu(u.sioOti, u.sioOtiIro, sioAt + SIOT - .1f, true);
                if (o > 0) { if (o >= 3) Iu("潮が、ほどいて くれました！", 2.6f, "joy"); tens.Add(new Ten2 { x = GX(u.sioOti[0]), y = GY(u.sioOti[0]), s = u.sioTen.ToString(), iro = 2, t = -(sioAt + SIOT - ck) }); }
            }
            // 泡に入っていた品物
            for (int i = 0; i < u.sina.Count; i++)
            {
                var p = u.sina[i]; bool kai = u.sinaIro[i] == Ban.SUIJI; float at = (i >= u.sinaSio ? sioAt + SIOT : t1) + .1f; int saki = men.me < 2 || kai ? -1 : n0 == 0 && g.neru[0] > 0 ? 0 : 1; sina.Add(new Sina { x = GX(p), y = GY(p), at = at, v = u.sinaIro[i], saki = saki, matu = !kai && u.erabu }); if (!kai && u.erabu) { ers = null; ersAt = at + .55f; } app.pg.Oto(kai ? "kai" : "satou", 0, 1, 0, at - ck);
                if (kai) Iu("スイジガイ！ 魔よけの 貝です。", 3, "realize"); else if (!u.erabu) Iu("黒糖、どうぞ。 ……おいしいですよ。", 3, "talk");
            }
            // 赤い目
            for (int i = 0; i < men.me; i++)
            {
                int ku = men.me == 1 ? -1 : i; if (u.hiraku[i])
                {
                    bs.Mehiraku(true, i == 0 ? "itazura" : "naname", 99, ku); app.pg.Oto("me", i * -4, 1, 0, .1f); bool hatu = (app.meMita >> i & 1) == 0; app.meMita |= 1 << i; if (hatu) { sinT = 2.0f; kiT = 0; Iu(i == 0 ? "線が、さかさま……！ 杼の先は、ほんとの向きです。" : "線が…… 消えちゃった？ 杼の先を、たよりに……。", 5, "surprise"); h.Do("odoroki", 1.6f); } else Iu(i == 0 ? "また 見てます……！" : "線が、消えました……。", 2); if (!(i == 1 && u.hiraku[0])) Yobu("k_me", fx + 154, fy + 96, hatu ? 2.0f : .9f);
                }
                else if (u.tojiru[i] && g.neru[i] == 0) { bs.Mehiraku(false, "nemui", 99, ku); app.pg.Oto("me2", 0, 1, 0, 0); }
                else if (!g.meA[i] && g.neru[i] == 0 && g.meK[i] == Shoubu.TOJI - 1) bs.Mehiraku(true, "hoso", 2, ku); if (g.neru[i] > 0 && g.neru[i] < 5) bs.Mehiraku(false, "niko", 99, ku); if (g.neru[i] == 1) Iu("……そろそろ、おなか すいたかも。", 2.4f);
            }
            app.pg.Kyoku(uta, men.kikai ? g.ki == 4 ? 4 : g.ki >= 2 ? 3 : g.Dan * 2 < Shoubu.KI2 ? 1 : 2 : 1 + (g.Dan * 3 / men.dan)); if (u.kati == Kati.Kati) { dan = 2; menT = -.2f; } else if (u.kati != Kati.Tuzuku) Sikujiri(u.kati); else if (g.ki == 4) { hazure = 1.4f; Iu("……もう一度。 まっすぐ。", 3, "guide"); }
            else if (g.nokori == 0 && g.doroTe) Iu("あとは、泥玉だけ……。", 2.4f, "worry"); else if (g.nokori == 3 && !dr) { Iu("あと 三つ…… おちついて。", 2.4f, "worry"); app.pg.Oto("nokori", 0, 1, 0, 0); } if (u.kawari) KikaiKawari(); if (g.matu && u.kati != Kati.Tuzuku) Watasu(0);
        }

        /// <summary>つけねをなくした泡を、落とす予定に入れる。sio = 潮で外れた泡（段といっしょに動いてから落ちる）</summary>
        void Otosu(List<Masu> l, List<int> iro, float t1, bool sio)
        {
            int o = l.Count, k = 0; for (int i = 0; i < o; i++) { var p = l[i]; if (iro[i] == Ban.KANE) k++; oti.Add(new Oti { x = GX(p), y = GY(p), iro = iro[i], ito = p.r * 3 + p.c, dan = sio && sioR[p.r] ? p.r : -1, at = t1 + .16f + p.r * .012f + M.R() * .05f, vx = M.R(-26, 26), vy = M.R(-60, -20) }); }
            if (o == 0) return; app.pg.Oto("oti", o, 1, 0, t1 - ck); if (k > 0 && o < 4) Iu(k > 1 ? "がしゃん、って……。 おこられない、かな。" : "封じ具が、落ちた……！", 2.6f, "surprise"); if (o < 4) return; Yobu(o >= 9 ? "k_dai" : "k_matome", fx + 154, fy + 92, 1.5f, "×" + o, "dB", t1 + .1f); app.pg.Oto("matome", o, 1, 0, t1 - ck + .1f); h.Do("kansei", 1.7f); Iu(o >= 9 ? "わぁ……！ いっぺんに、こんなに！" : "まとめて 落ちました！", 2.6f, o >= 9 ? "happy" : "cheer");
        }

        void Sikujiri(Kati k)
        {
            dan = 5; menT = mati.Count > 0 ? -1.4f : 0; kekka = k == Kati.Tarinai ? "糸が、たりない……" : k == Kati.Makare ? "布が、もどされた……" : "泡で、いっぱい……"; satosi = k == Kati.Tarinai ? "つけねを ほどくと、少ない 玉で たくさん 落ちます" : k == Kati.Makare ? "まとめて 落とすほど、機械を 押しかえせます" : men.kikai ? "三つ ほどくたび、機械が 上へ もどります" : "下に ためる前に、上の つけねを ねらって"; app.sippai++; h.Do("tere", 0); h.Fudan("suwaru"); kao = "worry"; kaoT = 0; iu = null; app.pg.Oto("make", 0, 1, 0, .3f); app.pg.Kyoku("", 0);
        }

        void Yurasu(float x, float y, float v) { for (int r = 0; r < Ban.ROW; r++) for (int c = 0; c < Ban.Cols(r); c++) { if (g.ban.k[r, c] == 0) continue; float ex = fx + Ban.X(r, c) - x, ey = fy + Ban.Y(r) + g.ban.oy - y, d = M.Sqrt(ex * ex + ey * ey); if (d > 84) continue; float k = v * (1 - d / 84) * 2.1f * (g.ban.k[r, c] == Ban.KANE ? .3f : 1); if (d < 1) { jvy[r, c] -= v * 1.6f; continue; } jvx[r, c] += ex / d * k; jvy[r, c] += ey / d * k; } }
        void Bane(float dt) { for (int r = 0; r < Ban.ROW; r++) for (int c = 0; c < Ban.COL; c++) { jvx[r, c] += (-520 * jx[r, c] - 15 * jvx[r, c]) * dt; jvy[r, c] += (-520 * jy[r, c] - 15 * jvy[r, c]) * dt; jx[r, c] += jvx[r, c] * dt; jy[r, c] += jvy[r, c] * dt; } if (yureAt > 0 && ck > yureAt) { yureAt = -1; yureT = .28f; } }

        void Hodokeru()
        {
            for (int i = 0; i < mati.Count; i++) { var q = mati[i]; if (ck < q.at) continue; mati.RemoveAt(i--); float x = GX(q.m), y = GY(q.m); tb.Hajike(x, y, q.iro); Yurasu(x, y, 16); Ito1(x, y, q.iro, 0, q.saki); }
        }
        void Ito1(float x, float y, int iro, float okure, byte saki = 0) { float ex = (saki == 1 ? fx + 154 : lx + 74) - x; ito.Add(new Ito { x0 = x, y0 = y, cx = x + ex * .35f + M.R(-30, 30), cy = saki == 1 ? y + M.R(20, 60) : Math.Min(y, ly + 90) - M.R(40, 100), at = ck + okure, dur = M.R(.55f, .68f), iro = iro, saki = saki }); }
        void Otiru(float dt)
        {
            float yuka = py + 26; for (int i = 0; i < oti.Count; i++)
            {
                var q = oti[i]; if (ck < q.at) continue; bool tetu = q.iro == Ban.KANE; if (!q.on) { q.on = true; tb.Wa(q.x, q.y, E.C(Iro5.USUI[q.iro], .8f), .2f); } q.vy += (tetu ? 980 : 760) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 9; if (q.x < fx + 14 || q.x > fx + 294) q.vx = -q.vx; if (q.y < yuka) { oti[i] = q; continue; }
                if (tetu) { tb.Hibana(q.x, yuka); app.pg.Oto("tetu", M.Ri(4), 1, (q.x - px) / 220, 0); if (app.yure) { yure = 2; yureT = Math.Max(yureT, .16f); } for (int j = 0; j < 3; j++) { int c = 1 + (q.ito + j) % 5; tb.Tama(q.x, yuka, M.R(-60, 60), M.R(-150, -60), 420, Iro5.AKA[c], .5f); Ito1(q.x, yuka, c, j * .07f); } }
                else { tb.Hajike(q.x, yuka, q.iro, 1.25f); app.pg.Oto("war", M.Ri(5), .7f, (q.x - px) / 220, 0); Ito1(q.x, yuka, q.iro, 0); Ito1(q.x, yuka, q.iro, .06f); } oti.RemoveAt(i--);
            }
        }
        float OsaY(int n) { return ly + 236 - 132f * n / men.dan; }
        void Itoten(Ito q, float k, out float x, out float y) { float a = 1 - k, x1 = lx + 74 + M.Sin(q.at * 37) * 34, y1 = OsaY(nuno.Count) - 6; if (q.saki == 1) { x1 = fx + 154 + M.Sin(q.at * 37) * 5; y1 = fy - 10; if (dan == 7) { x1 = fx + 154 + kiX + (M.Sin(q.at * 911) > 0 ? 116 : -116); y1 = fy + kiY - 34; } } x = a * a * q.x0 + 2 * a * k * q.cx + k * k * x1; y = a * a * q.y0 + 2 * a * k * q.cy + k * k * y1; }
        void Nagareru()
        {
            for (int i = 0; i < ito.Count; i++)
            {
                var q = ito[i]; if (ck < q.at + q.dur) continue; ito.RemoveAt(i--); if (q.saki == 1) { float X, Y; Itoten(q, 1, out X, out Y); tb.Kirari(X, Y, E.C(Iro5.USUI[q.iro]), 6, 30); continue; } if (q.saki == 0 && kari > 0) { kari--; continue; }
                if (q.saki == 0 && nuno.Count < men.dan) { nuno.Add(q.iro); oriT = 1; float y = OsaY(nuno.Count); for (int j = 0; j < 3; j++) tb.Kirari(lx + 22 + M.R() * 104, y + 2, E.C(Iro5.USUI[q.iro]), 2, 16); tb.Hikari(lx + 74, y, 1.0f, Iro5.NAKA[q.iro], .3f, .6f); if (ck - tonAt > .055f) { tonAt = ck; app.pg.Oto("ton", nuno.Count * 24f / men.dan, .8f, .5f, 0); } } else tb.Kirari(lx + 74 + M.R(-40, 40), OsaY(nuno.Count) - 4, E.C(Iro5.USUI[q.iro]), 6, 30);
            }
        }

        // ---- ひと休み ----
        void Yasumu() { yasumi = true; app.pg.Oto("osu", 0, 1, 0, 0); er = new Erabu(); er.Add("tuduki", "つづける", true).Add("mou", "この面を はじめから").Add("oto", "音", false, () => app.Otoji()).Add("yure", "画面の ゆれ", false, () => app.yure ? "あり" : "なし").Add("sen", "走査線", false, () => app.sousa ? "あり" : "なし").Add("yame", "題へ もどる"); }
        void YasumiSusumu(float dt, ref Te te) { er.Tate(E.VW * .5f, E.VH * .5f - 78, 210, 26, 6); if (te.yasumi || te.modoru) { yasumi = false; return; } var r = er.Susumu(dt, ref te, app.pg); if (r == "tuduki") yasumi = false; else if (r == "mou") app.Mou(this, tasuke); else if (r == "yame") app.Dai(); else if (r == "oto") app.Oto(); else if (r == "yure") { app.yure = !app.yure; app.Oboeru(); } else if (r == "sen") { app.sousa = !app.sousa; app.Oboeru(); } }
        void YasumiKaku() { E.Hako(0, 0, E.VW, E.VH, E.C(0x05040f, .62f)); float w = 262, hh = 246, x = M.Floor(E.VW * .5f - w * .5f), y = M.Floor(E.VH * .5f - 122); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.FutoNaka(E.VW * .5f, y + 15, "ひと休み", 0xffffff, 0xffc25a, 0x3a0f2e); er.Kaku(); }

        public bool mihonAsobi; float miT; Bot.Te miA;      // 題の画面をそのままにしておくと始まる、見本の遊び
        void MihonSusumu(float dt, ref Te te)
        {
            if (te.osu || te.kettei || te.modoru || te.yasumi || dan >= 3 && dan != 5 && menT > 1.6f || t > 26 || dan == 5) { mihonAsobi = true; if (!owatta) { owatta = true; app.Dai(); } } te = new Te { x = -99, y = -99 }; if (!Hima) { miT = 0; return; }
            miT += dt; if (miT - dt <= 0) { miA = Bot.Itte(g, 1); if (miA.te == 1) { Kaeru(); return; } } ang = M.Tikaku(ang, miA.a, 5, dt); if (miT > .95f) { ang = miA.a; Utu(); }
        }
        bool owatta;

        // ---- 自動の確かめ用 ----
        Bot.Te boT; bool boKae; public int DanNow { get { return dan; } } public bool Hima { get { return TeAki && sioMv == 0 && hazure <= 0 && !g.matu && !((g.Uso || g.Kesu) && kiT < sinT); } } public float FX { get { return fx; } } public float FY { get { return fy; } }
        public void Kaeru() { if (doroK > 0 && doroK < 1) return; if (tl < 0 && okuri >= 1 && kaeT >= 1) { bool d = g.doroTe; if (g.Irekae()) { if (!d) kaeT = 0; app.pg.Oto("kae", 0, 1, 0, 0); } } } public void Utu(float a) { ang = a; Utu(); }
        /// <summary>自動の遊び手に、一手まかせる。何かしたら true</summary>
        public bool Makaseru(int depth) { if (g.matu) { if (ers == null) return false; Watasu(0); return true; } if (!Hima) return false; if (!boKae) { boT = Bot.Itte(g, depth); if (boT.te == 1) { Kaeru(); return boKae = true; } if (boT.te == 2 && !g.doroTe) { DoroMotu(); return boKae = true; } } boKae = false; Utu(boT.a); return true; }
    }
}
