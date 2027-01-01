// 遊ぶ画面の、描く方
using System;
using System.Collections.Generic;

namespace Haizen
{
    public sealed partial class Dai
    {
        readonly List<Mono> mono = new List<Mono>(); static readonly Sp[] RY = new Sp[32]; static Sp Ry(int n) { return RY[n] ?? (RY[n] = E.Get("ry" + n)); } static readonly Sp[] KB = new Sp[24]; static Sp Kb(int n) { return KB[n] ?? (KB[n] = E.Get("kb" + n)); }
        public override void Kaku()
        {
            if (wakT > 0) { E.dx = M.Floor(M.Sin(t * 90) * 2.5f * wakT / .25f); wakT -= .016f; } var a = m.ma; hy.Yuka(); Sita();
            for (int i = 0; i < Ma.TANA; i++) { var s = m.tana[i]; if (s == null) continue; float k = M.C1(s.t * 5), y = a.dai - 3 - M.Floor((1 - M.Out(k)) * 12); bool mi = m.NakaMieru(s, a.KX(i), a.dai); E.D(E.bg, s.futa && !mi ? E.Get("futa") : Ry(s.ryori), a.KX(i), y, E.SIRO, 0, k < 1 ? (int)(160 * (1 - k)) : 0); if (s.futa && mi) E.D(E.bg, E.Get("futa"), a.KX(i) + 6, y - 15, E.C(0xffffff, .5f)); if (!s.futa) Yuge(a.KX(i), y - 12, i); if (men.futa && !s.futa) { float u = 1 - s.t / Mise.FUTA; E.Hako(a.KX(i) - 14, a.dai + 5, 28, 3, E.C(0x1a0e24, .8f)); E.Hako(a.KX(i) - 13, a.dai + 6, 26 * M.C1(u), 1, E.C(0xffe97c)); } }
            mono.Clear(); for (int i = 0; i < 6; i++) mono.Add(new Mono { k = 0, n = i, x = a.tx[i], y = a.ty[i] }); foreach (var q in m.kyaku) mono.Add(new Mono { k = 1, n = q.ban, o = q, x = q.x, y = q.Suwaru ? a.ty[q.seki / 2] - 27 : q.y }); foreach (var c in m.ko) mono.Add(new Mono { k = 2, n = c.who, o = c, x = c.x, y = c.y }); hy.Kazari(mono); mono.Sort(Mono.Kurabe);
            foreach (var z in mono) { if (z.k == 0) { hy.Tukue(z.n); for (int s = z.n * 2; s < z.n * 2 + 2; s++) { var q = m.SekiNoHito(s); if (q != null && q.k == Kyo.Taberu && q.ryori >= 0) { E.D(E.bg, Ry(q.ryori), a.SX(s), a.ty[z.n] - 12, E.SIRO, 0, q.t < .15f && !men.saigo ? 200 : 0); if (men.saigo ? q.hito >= 20 : q.t < 2.5f) Yuge(a.SX(s), a.ty[z.n] - 24, s); } } } else if (z.k == 1) KyakuKaku((Kyaku)z.o); else if (z.k == 2) KoKaku((Ko)z.o); else hy.KazariKaku(z); }
            tb.Kaku(); if (dan != D.Hajime || men.saigo) foreach (var q in m.kyaku) Fuki(q); foreach (var b in tob) { float k = b.t, y = b.y - 10 - M.Out(k * 1.4f) * 18, al = M.C1((1 - k) * 4); E.FutoNaka(M.Clamp(b.x, 40, E.VW - 40), y, b.s, 0xffffff, b.k == 0 ? 0xffe97c : b.k == 1 ? 0xa4f4e4 : 0xff9a94, b.k == 2 ? 0x5a0c2c : 0x4a2414, al); }
            E.dx = 0; Hud(); if (kakiT < 1.5f) { float k = M.Back(M.C1(kakiT / .3f)) * (1 - M.In((kakiT - 1.15f) / .35f)); if (k > 0) E.X(E.Get("k_wa"), cx, tate ? E.VH * .42f : E.VH * .5f, k, k); }
            if (dan == D.Hajime && !men.saigo) HajimeKaku(); if (dan == D.Asobu && dT < .9f && !men.saigo) { float k = M.Back(M.C1(dT / .25f)) * (1 - M.In((dT - .6f) / .3f)); E.X(E.Get("k_kaiten"), cx, E.VH * .46f, k, k); } if (dan == D.Owari && !men.saigo) { float k = M.Back(M.C1(dT / .3f)); E.Hako(0, 0, E.VW, E.VH, E.C(0x1a0e24, .3f * M.C1(dT * 3))); E.X(E.Get("k_owari"), cx, E.VH * .46f, k, k); } if (dan == D.Kekka) KekkaKaku();
            if (dan == D.Yasumi) { E.Hako(0, 0, E.VW, E.VH, E.C(0x1a0e24, .66f)); E.FutoNaka(cx, E.VH * .5f - er.b.Count * 16 - 18, "ひとやすみ", 0xffffff, 0xffe97c, 0x4a1438); er.Kaku(); } if (mihonAsobi) { E.Naka(12, cx, E.VH - (tate ? 80 : 16), "ふれると、題の画面へ", E.C(0xffffff, .6f + .3f * M.Sin(t * 3)), E.C(0x1a0e24)); }
        }
        void Yuge(float x, float y, int i) { for (int j = 0; j < 2; j++) { float q = M.Fr(t * .6f + j * .5f + i * .23f); E.D(E.bg, E.Get("kemuri" + Math.Min(4, (int)(q * 5))), x + M.Sin(t * 2 + j * 3 + i) * 3, y - q * 15, E.C(0xffffff, .42f * (1 - q))); } }
        /// <summary>床の上のしるし：行き先と、蒼のそば</summary>
        void Sita()
        {
            var a = m.ma; mT += .016f; if (men.futari) { var c = m.ko[1]; float r = Mise.SOBA, yr = r / 1.15f; for (int i = 0; i < 40; i++) { float q = i / 40f * M.PI * 2 + t * .12f, q2 = q + .09f; if (i % 2 == 0) { float X = c.x + M.Cos(q) * r, Y = c.y + M.Sin(q) * yr; if (Y > a.dai + 18) E.Sen(E.bg, X, Y, c.x + M.Cos(q2) * r, c.y + M.Sin(q2) * yr, 2, E.C(0x8cc8ff, .75f)); } } }
            if (mT < .5f) E.D(E.bg, E.Get("wa" + Math.Min(5, (int)(mT * 12))), mX, mY, E.C(0xfff0c0, .7f * (1 - mT * 2)));
            for (int w = 0; w < m.ko.Length; w++) { var c = m.ko[w]; if (c.miti == null) continue; uint col = E.C(c.who == 0 ? 0xff8a70 : c.who == 1 ? 0x70b4ff : 0xffe07c, w == m.ima ? .85f : .5f); float x = c.x, y = c.y; for (int i = 0; i + 1 < c.miti.Count; i += 2) { float X = c.miti[i], Y = c.miti[i + 1], L = Ma.D(x, y, X, Y), f = M.Fr(t * 2) * 10; for (float d = f; d < L; d += 10) E.Hako(E.bg, M.Floor(x + (X - x) * d / L), M.Floor(y + (Y - y) * d / L), 2, 2, col); x = X; y = Y; } }
        }
        void KyakuKaku(Kyaku q)
        {
            var a = m.ma; if (!q.Suwaru) { bool tuku = q.miti != null && q.miti.Count > 0; hy.Kage(q.x, q.y - 1); Hito.K(q.hito, tuku ? 6 + ((int)(t * 7.5f + q.ban) & 3) : 7, q.x, q.y, !q.migi, q.k == Kyo.Kaeru || q.k == Kyo.Akirame ? 1 : M.C1(q.t * 4)); if (q.k == Kyo.Akirame) { float u = M.Floor(M.Sin(t * 9) * 1.2f); E.Moji(12, q.x + 8, q.y - 52 + u, "…", E.C(0xffffff), 9, 0, E.C(0x1a0e24)); } return; }
            float x = a.SX(q.seki), y = a.ty[q.seki / 2] - 26; if (q.hito >= 20) { bool nemu = true; E.D(E.bg, E.Get(q.hito == 20 ? "NK" : "NA"), x + (q.hito == 20 ? 9 : -9), y + (nemu ? M.Floor(M.Sin(t * 1.6f + q.hito) * .9f + .5f) : 0), E.SIRO, 0, 0, q.hito == 21); return; }
            int p; if (men.saigo) p = (int)(t * .7f + q.ban * .6f) % 4 == 0 ? 1 : 0; else if (q.k == Kyo.Iu) p = 2; else if (q.k == Kyo.Taberu) p = q.t < .5f ? 2 : ((int)(q.t * 3.4f) & 1) == 0 ? 3 : 4; else p = q.Nokori < .3f ? 5 : M.Fr(t * .31f + q.ban * .17f) > .94f ? 1 : 0; float hop = q.k == Kyo.Iu ? M.Sin(M.C1(q.t / .3f) * M.PI) * 4 : q.k == Kyo.Taberu && q.t < .35f ? M.Sin(q.t / .35f * M.PI) * 6 : q.k == Kyo.Matu && q.Nokori < .3f ? M.Sin(t * 30) * .8f : 0; Hito.K(q.hito, p, x + (q.Nokori < .2f && q.k == Kyo.Matu ? M.Floor(M.Sin(t * 40) * 1.2f) : 0), y + 1 - hop, q.seki % 2 == 1);
        }
        void KoKaku(Ko c)
        {
            hy.Kage(c.x, c.y - 1); bool me = m.ko[m.ima] == c, hi = c.hidari; int n = c.te.Count, u, f = 0; if (c.bikkuri > 0) u = 3; else if (c.ugoku) { bool ha = c.who == 0 && n < 3; u = ha ? 2 : 1; f = (int)(c.aruku / (ha ? 15 : 10)) & 3; } else if (c.okiT < .22f) u = 4; else if (m.kaki > 4.4f && n == 0) u = 5; else { u = 0; f = (int)(t * 2.4f + c.who) & 3; } if (men.saigo && u == 0) f = (int)(t * 2) & 3;
            float bob = u == 2 || u == 1 ? f & 1 : 0; if (n > 1) Te(c, 1, bob); Hito.W(c.who, u, f, c.x, c.y, hi, me && hoK < .12f ? 90 : 0); if (n > 0) Te(c, 0, bob); if (n > 2) Te(c, 2, bob); if (me && m.ko.Length > 1 && dan == D.Asobu) { float y = c.y - 58 - (n > 2 ? 15 : 0) + M.Floor(M.Sin(t * 5) * 1.5f); E.D(E.Get("sippo" + (c.who == 1 ? "A" : "")), c.x, y, c.who == 0 ? E.C(0xff7a68) : E.C(0x7cb8ff)); }
        }
        /// <summary>運ぶ皿。一枚目は前の手、二枚目は後ろの手、三枚目は頭の上（顔が、かくれないように）</summary>
        void Te(Ko c, int i, float bob)
        {
            var q = c.te[i]; float s = c.hidari ? -1 : 1, x = c.x + s * (i == 0 ? 16 : i == 1 ? -17 : 2) + (i == 2 && c.ugoku ? M.Sin(t * 12) * 1.4f : 0), y = c.y - (i == 2 ? c.who == 2 ? 41 : 47 : i == 1 ? 24 : c.who == 2 ? 22 : 21) + bob; bool mi = m.NakaMieru(q, c.x, c.y);
            E.D(E.bg, q.futa && !mi ? E.Get("futa") : Ry(q.ryori), x, y, E.SIRO); if (q.futa && mi) E.D(E.bg, E.Get("futa"), x + 5 * s, y - 9, E.C(0xffffff, .35f));
        }
        void Fuki(Kyaku q)
        {
            if (men.saigo) { if (q.hito < 20 || q.k != Kyo.Matu) return; float z = M.Fr(t * .3f + q.hito * .5f); E.Moji(12, m.ma.SX(q.seki) + z * 10, m.ma.ty[q.seki / 2] - 62 - z * 18, "z", E.C(0xffffff, M.C1(1.6f - z * 1.6f)), 9, 0, E.C(0x1a0e24, M.C1(1.6f - z * 1.6f) * .8f)); return; } if (q.k != Kyo.Iu && q.k != Kyo.Matu && q.k != Kyo.Seki) return;
            int mi = q.k == Kyo.Seki ? 0 : m.Mieru(q); float x = q.k == Kyo.Seki ? q.x : m.ma.SX(q.seki), b = (q.k == Kyo.Seki ? q.y - 36 : m.ma.ty[q.seki / 2] - 26) - (q.hito == 3 || q.hito == 8 ? 37 : 34) - 6, k = q.k == Kyo.Iu ? M.Back(M.C1(q.t / .25f)) : 1, n = q.Nokori; bool sos = n < .25f && q.k != Kyo.Iu; if (sos) x += M.Floor(M.Sin(t * 34) * 1.2f); string A = mi == 2 ? "A" : ""; if (k < .5f) return;
            if (mi == 0) { E.Mado(E.Get("mado_fuki"), x - 16, b - 18, 32, 20, 9); E.D(E.Get("sippo"), x, b); for (int i = 0; i < 3; i++) E.Hako(x - 7 + i * 6, b - 12 - ((int)(t * 4) % 3 == i ? 1 : 0), 2, 2, E.C(0x5868a0)); Bar(x - 11, b - 5, 22, n); return; }
            float w = 42, h = 34 * M.Lerp(.7f, 1, k); E.Mado(E.Get("mado_fuki" + A), x - w * .5f, b - h + 2, w, h, 11); E.D(E.Get("sippo" + A), x, b); bool kie = men.kieru && mi == 1 && q.kie < 1.2f && ((int)(t * 9) & 1) == 0; uint c = kie ? E.C(0xffffff, .45f) : E.SIRO;
            if (q.kata == 2) { E.D(Kb(q.onaji), x, b - 17, c); E.D(E.Get("ic_kaeru"), x + 15, b - 26, c); } else E.D(Ry(q.ryori), x, b - 15, c); if (q.kata == 1) { E.D(E.Get("ic_okawari"), x + 15, b - 26, c); } if (men.no == 4 && mi == 2 && q.kata == 2) E.X(Ry(q.ryori), x + 13, b - 8, .5f, .5f, 0, c); Bar(x - 16, b - 5, 32, n);
        }
        static void Bar(float x, float y, float w, float n) { E.Hako(x, y, w, 3, E.C(0xb0bcd4)); E.Hako(x, y, M.Floor(w * M.C1(n)) + 1, 3, n > .5f ? E.C(0x3cb070) : n > .25f ? E.C(0xf0a428) : E.C(0xe84040)); }

        void Hud()
        {
            E.Mado(E.Get("mado_osu"), bP.x, bP.y, bP.w, bP.h, 9); E.D(E.Get("ic_pause"), bP.x + 16, bP.y + 14); if (men.saigo) { if (dan == D.Asobu) { var c = m.ko[0]; string s = c.te.Count == 0 ? "台所の 椀を、ふたりの ところへ" : c.te[0].ryori == 20 ? "赤い 椀は、紅へ" : "青い 椀は、蒼へ"; Kotoba(s, M.C1(dT * 2)); Yubisasi(); } return; }
            // 得点と、星の線
            E.Mado(E.Get("mado_ban"), 5, 4, 164, 42, 11); E.Kazu(hoT < .3f ? "dT" : "dS", 156, 8, m.ten.ToString(), 1); E.Moji(12, 16, 11, men.no == 8 ? "大いそがし" : men.no + "の 面", E.C(0xffe0d4)); float W = 138, mx = men.hosi[2] * 1.06f; E.Hako(16, 33, W, 5, E.C(0x0a1434)); E.Hako(17, 34, (W - 2) * M.C1(m.ten / mx), 3, E.C(0xffc84c)); for (int i = 0; i < 3; i++) E.D(E.Get(m.ten >= men.hosi[i] ? "hosis1" : "hosis0"), 17 + (W - 2) * men.hosi[i] / mx, 35);
            // 日の道：のぼりきったら、おしまい
            float x0 = Math.Max(184, cx - 104), x1 = Math.Min(E.VW - 46, cx + 104), k = 1 - m.nokori / men.jikan, xs = x0 + (x1 - x0) * k, sos = m.nokori < 10 ? M.Abs(M.Sin(t * 8)) : 0; E.Mado(E.Get("mado_ban"), x0 - 8, 4, x1 - x0 + 16, 26, 11); E.Hako(x0 + 2, 16, x1 - x0 - 4, 3, E.C(0x24508a)); E.Hako(x0 + 2, 16, xs - x0 - 2, 3, E.C(0xffb04c)); E.D(E.Get("hi"), M.Clamp(xs, x0 + 8, x1 - 8), 17, E.SIRO, 0, (int)(sos * 130)); string b = ((int)Math.Ceiling(m.nokori)).ToString(); E.Kazu(m.nokori < 10 ? "dT" : "dC", k < .5f ? x1 - 4 : x0 + 4, 10, b, k < .5f ? 1 : 0);
            // 七つ つづけて とどけると、「いただきます！」がそろう
            int n_ = m.kaki > 0 ? Mise.WA : m.tuzuki % Mise.WA; const string IT = "いただきます！"; float hx = (x0 + x1) * .5f - 49; E.Mado(E.Get("mado_ban"), hx - 9, 28, 116, 22, 9, E.C(0xffffff, .94f)); for (int i = 0; i < Mise.WA; i++) { bool on = i < n_; float y = 32 - (m.kaki > 0 ? M.Floor(M.Abs(M.Sin(t * 7 - i * .5f)) * 3) : on && i == n_ - 1 && hoT < .25f ? 3 : 0); E.Moji(12, hx + i * 14 + 1, y, IT.Substring(i, 1), on ? E.C(m.kaki > 0 ? 0xfff0a0 : 0xffb060) : E.C(0x5f83c0), 1, 0, on ? E.C(0x6a1838) : 0); }
            if (dan == D.Kekka || dan == D.Hajime) return; for (int i = 0; i < m.ko.Length; i++) Fuda(i); if (men.no == 1 && m.todoketa < 2 && dan == D.Asobu) Yubisasi(); if (msT < 2.4f) Kotoba(ms, M.C1((2.4f - msT) * 4)); else if (dan == D.Asobu && m.t < 9) Kotoba(men.osie, M.C1((9 - m.t) * 2));
        }
        /// <summary>はじめての人へ。つぎに ふれる所を、しめす</summary>
        void Yubisasi() { var c = m.ko[0]; var a = m.ma; float x = -1, y = 0; if (c.te.Count > 0) { foreach (var q in m.kyaku) if (q.k == Kyo.Matu && q.ryori == c.te[0].ryori) { x = a.SX(q.seki); y = a.ty[q.seki / 2] - (men.saigo ? 66 : 108); break; } } else for (int i = 0; i < Ma.TANA; i++) if (m.tana[i] != null) { x = a.KX(i); y = a.dai - 26; break; } if (x < 0) return; y -= M.Abs(M.Sin(t * 5)) * 6; E.Tri(x, y, E.C(0x6a1838), E.C(0xffe060)); }
        void Fuda(int i)
        {
            var c = m.ko[i]; var q = bK[i]; bool on = i == m.ima; E.Mado(E.Get(on && m.ko.Length > 1 ? "mado_osu2" : "mado_ban"), q.x, q.y, q.w, q.h, 9, E.C(0xffffff, .95f)); float x = tate ? q.x + 24 : q.x + q.w * .5f, y = tate ? q.y + 24 : q.y + 19; E.D(Kb(20 + c.who), x, y); E.Naka(16, x, y + 8, c.who == 0 ? "紅" : "蒼", E.C(0xffffff), E.C(0x1a0e24)); for (int k = 0; k < c.Moteru; k++) { float X = tate ? q.x + 62 + k * 40 : q.x + q.w * .5f, Y = tate ? q.y + 28 : q.y + 82 - k * 17; if (k < c.te.Count) { var s = c.te[k]; var p = s.futa && !m.NakaMieru(s, c.x, c.y) ? E.Get("futa") : Ry(s.ryori); if (tate) E.D(p, X, Y); else E.X(p, X, Y, .75f, .75f); } else E.Hako(X - 9, Y + (tate ? 4 : 2), 18, 2, E.C(0x6a86b8, .6f)); } if (!tate && !on && m.ko.Length > 1 && !app.yubi) E.D(E.Get("key_Q"), q.x + q.w - 8, q.y + 2);
        }
        void Kotoba(string s, float a) { s = Moji.Oru(12, s, Math.Min(E.VW - 60, 420)); float w = E.Haba(12, s); int g = 1; foreach (var c in s) if (c == '\n') g++; float hh = 12 + g * 15, x = M.Floor(cx - w * .5f - 13), y = tate ? E.VH - 68 - hh : E.VH - hh - 2; E.Mado(E.Get("mado_ban"), x, y, w + 26, hh, 11, E.C(0xffffff, a)); E.Moji(12, x + 13, y + 7, s, E.C(0xfff4e4, a), 9999, 15); }
        void HajimeKaku()
        {
            float k = M.Out(dT / .3f) * (1 - M.In((dT - (nidome ? .5f : 1.8f)) / .3f)), y = M.Floor(E.VH * .44f), h = 40 * k; E.Hako(0, y - h, E.VW, h * 2, E.C(0x1a0e24, .86f)); E.Hako(0, y - h, E.VW, 2, E.C(0xff8a5c, k)); E.Hako(0, y + h - 2, E.VW, 2, E.C(0xff8a5c, k)); if (k < .6f) return; E.FutoNaka(cx, y - 28, men.na, 0xffffff, 0xffd4a0, 0x6a1838); string s = Moji.Oru(12, men.osie, E.VW - 40); float Y = y + 2; foreach (var l in s.Split('\n')) { E.Naka(12, cx, Y, l, E.C(0xfff0dc)); Y += 16; }
        }
        void KekkaKaku()
        {
            float x, y, w, h, k = M.Back(M.C1(dT / .35f), 1.2f); Ban(out x, out y, out w, out h); E.Hako(0, 0, E.VW, E.VH, E.C(0x1a0e24, .46f * M.C1(dT * 3))); E.Mado(E.Get("mado_ban"), x, y + (1 - k) * 40, w, h, 11, E.C(0xffffff, M.C1(dT * 5))); E.X(E.Get(hosi > 0 ? "k_kati" : "k_make"), cx, y - 2, k, k); if (dT < .3f) return;
            for (int i = 0; i < 3; i++) { bool on = i < hosiN; float z = (on ? 1 + .9f * M.C1(1 - hT[i] / .22f) : 1) * 1.4f; E.X(E.Get(on ? "hosi1" : "hosi0"), cx - 46 + i * 46, y + 42, z, z, 0, E.SIRO, 0, on && hT[i] < .12f ? 200 : 0); if (i < 3) E.Naka(12, cx - 46 + i * 46, y + 60, men.hosi[i].ToString(), E.C(on ? 0xffe97c : 0x8aa4d0)); } E.Kazu("dT", cx, y + 78, ((int)tenM).ToString(), .5f); if (sin && dT > 1.4f) { float z = M.Back(M.C1((dT - 1.4f) / .3f)); E.X(E.Get("k_sin"), cx + w * .5f - 50, y + 84, z * .8f, z * .8f, -.12f); }
            string[] a = { "とどけた　" + m.todoketa + "皿", "つづけて　" + m.tuzukiMax + "皿", "まちがい　" + m.matigai + "回", "帰った人　" + m.kaetta + "人" }; for (int i = 0; i < 4; i++) E.Moji(12, cx - 130 + i % 2 * 142, y + 110 + i / 2 * 20, a[i], E.C(0xf4fbff), 9999, 0, E.C(0x0a1434)); if (hosi == 0) E.Naka(12, cx, y + 150, "あと " + Math.Max(0, men.hosi[0] - m.ten) + " 点", E.C(0xffc8a0)); else if (yuru) E.Naka(12, cx, y + 150, "ゆっくり あそんだ 時の ★は、ひとつまで", E.C(0xbfd8f0)); er.Kaku(M.C1((dT - .5f) * 4));
        }
    }
}
