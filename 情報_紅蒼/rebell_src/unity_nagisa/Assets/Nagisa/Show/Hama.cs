// 場所：与論の南の浜。月、波、帝国の見はり塔の光、海へ帰る子ガメ。夜から夜明けまで
using System;
using System.Collections.Generic;

namespace Nagisa
{
    /// <summary>子ガメ一ぴき。hikaru = 光の子ガメ。dan: 0 とび出す、1 歩く、2 泳ぐ</summary>
    public sealed class Ko { public bool hikaru, kazoe; public int dan; public float x, y, t, x0, y0, x1, y1, v, p, okure, gyaku; }

    public sealed class Hama
    {
        public float t, asa, umi, tou = 1, toX = -1, toY, toT, kurai; public float ageru, waki = -1; public readonly List<Ko> ko = new List<Ko>(); public int kaetta; public Action<Ko> tuita;       // ageru = 絵を上げる高さ、waki = 縦の画面での左のずれ、toX = 探照灯が照らす所
        readonly Sp yh, ah, ym, am; readonly Sp[] yn, an, ka, mo; struct Hosi { public float x, y, s, p; } readonly Hosi[] hosi = new Hosi[40]; struct Miti { public float x, y, t; } readonly Miti[] miti = new Miti[90]; int mn; float bx, by; struct Kg { public float u, v, s, p; } readonly Kg[] kg = new Kg[60];
        public Hama() { yh = E.Get("y_hama"); ah = E.Get("a_hama"); ym = E.Get("y_mae"); am = E.Get("a_mae"); yn = E.Retu("y_nami", 6); an = E.Retu("a_nami", 6); ka = E.Retu("kame", 4); mo = E.Retu("kamo", 4); for (int i = 0; i < hosi.Length; i++) hosi[i] = new Hosi { x = M.R(0, 960), y = M.R(0, 600), s = M.R(.6f, 2.4f), p = M.R() * 9 }; for (int i = 0; i < kg.Length; i++) kg[i] = new Kg { u = M.R(), v = M.R(), s = M.R(.5f, 1.4f), p = M.R() * 9 }; }
        public static bool Tate { get { return E.VW <= E.VH; } }
        public float OX { get { return M.Floor(M.Clamp(Tate ? waki >= 0 ? -waki : -190 + (E.VW - 360) * .5f : E.VW * .5f - 500, E.VW - 960, 0)); } } public float OY { get { return M.Floor(E.VH - 800 - ageru); } }
        /// <summary>画面の高さ y での、波うちぎわの x</summary>
        public float Kisi(float y) { float q = M.Clamp(y - OY, 640, 800); int i = 0; while (i < KY.Length - 2 && KY[i + 1] < q) i++; return OX + M.Lerp(KX[i], KX[i + 1], (q - KY[i]) / (KY[i + 1] - KY[i])); }
        static readonly float[] KY = { 640, 650, 662, 680, 700, 720, 745, 770, 785, 800 }, KX = { 660, 545, 480, 420, 375, 338, 314, 268, 228, 196 };
        public float TukiX { get { return OX + 236; } } public float TukiY { get { return OY + 502; } }
        /// <summary>見はり塔の灯り</summary>
        public float ToX { get { return OX + 800; } } public float ToY { get { return OY + 486; } }

        // ---- 子ガメ ----
        /// <summary>卵から、光の子ガメがとび出す</summary>
        public void Umareru(float x, float y, float x1, float y1, float okure = 0) { ko.Add(new Ko { hikaru = true, x = x, y = y, x0 = x, y0 = y, x1 = x1, y1 = y1, v = M.R(40, 54), p = M.R() * 4, okure = okure }); }
        /// <summary>巣から、本物の子ガメが歩きだす。gyaku = まちがえて、灯りのほうへ歩く</summary>
        public void Aruku(float x, float y, float okure = 0, bool gyaku = false) { ko.Add(new Ko { dan = 1, x = x, y = y, v = M.R(30, 42), p = M.R() * 4, okure = okure, gyaku = gyaku ? 1 : 0 }); }
        void KoSusumu(float dt)
        {
            for (int i = 0; i < ko.Count; i++)
            {
                var k = ko[i]; if (k.okure > 0) { k.okure -= dt; continue; } k.t += dt; if (k.dan == 0) { float q = k.t / .5f; if (q >= 1) { k.dan = 1; k.t = 0; k.x = k.x1; k.y = k.y1; if (tuita != null) tuita(k); } else { k.x = M.Lerp(k.x0, k.x1, q); k.y = M.Lerp(k.y0, k.y1, q) - M.Sin(q * M.PI) * 46; } }
                else if (k.dan == 1) { if (k.gyaku > 0) { k.x += k.v * .55f * dt; if (k.x > E.VW + 20) { ko.RemoveAt(i--); } continue; } float v = k.v; if (!k.hikaru && k.t < .5f) v *= k.t * 2; k.x -= v * dt; k.y += M.Sin(k.t * 1.3f + k.p) * 2.2f * dt; if (k.hikaru && M.R() < dt * 7) Ato(k.x + 8, k.y - 2); if (k.x < Kisi(k.y) - 4) { k.dan = 2; k.t = 0; k.x0 = k.x; k.y0 = k.y; kaetta++; } }
                else { float q = k.t / 5.2f; if (q >= 1) { ko.RemoveAt(i--); continue; } k.x = M.Lerp(k.x0, TukiX + M.Sin(k.p * 9) * 24, M.IO(q)) + M.Sin(k.t * 2 + k.p) * 4; k.y = M.Lerp(k.y0, OY + 650, M.Out(q)); if (M.R() < dt * 5) Ato(k.x, k.y); }
            }
            for (int i = 0; i < mn; i++) if ((miti[i].t += dt) > 4) miti[i--] = miti[--mn];
        }
        void Ato(float x, float y) { if (mn < miti.Length) miti[mn++] = new Miti { x = x, y = y }; }
        public void Susumu(float dt) { t += dt; KoSusumu(dt); bx = M.Tikaku(bx, toX, 5, dt); by = M.Tikaku(by, toY, 5, dt); toT = M.Tikaku(toT, toX >= 0 ? 1 : 0, 6, dt); if (toT < .05f) { bx = toX; by = toY; } }

        public void Kaku()
        {
            float ox = OX, oy = OY; E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x0a0e2a)); int n = (int)(t * 1.5f) % 6; Hito(yh, yn[n], ox, oy, 1); if (asa > 0) Hito(ah, an[n], ox, oy, asa);
            for (int i = 0; i < hosi.Length; i++) { float b = M.C1(M.Sin(t * hosi[i].s + hosi[i].p) * 1.5f - .3f) * (1 - asa); if (b <= 0) continue; float x = M.Floor(ox + hosi[i].x), y = M.Floor(oy + hosi[i].y); E.Hako(E.bg, x, y, 1, 1, E.C(0xfff6e0, b)); if (b > .7f && (i & 3) == 0) { E.Hako(E.bg, x - 1, y, 3, 1, E.C(0xcfe2ff, .5f)); E.Hako(E.bg, x, y - 1, 1, 3, E.C(0xcfe2ff, .5f)); } }
            // 帰った子ガメの数だけ、海が光る
            for (int i = 0; i < kg.Length * (.25f + .75f * umi); i++) { float y = oy + 642 + kg[i].v * kg[i].v * 150, w = Kisi(y) - ox, x = ox + M.Fr(kg[i].u + t * .006f * kg[i].s) * w, b = M.C1(M.Sin(t * kg[i].s + kg[i].p)) * (.35f + .65f * umi); float l = 2 + (y - oy - 640) * .05f; E.Hako(E.bg, M.Floor(x), M.Floor(y), M.Floor(l), 1, E.C(asa > .5f ? 0xfff0c0 : i % 3 == 0 ? 0xe8fff4 : 0x7ae8d8, b * .8f)); }
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x767682, 0x808080, asa)); if (kurai > 0) E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x000008, kurai)); if (asa < 1) { Tubu.Akari(E.hikari, TukiX, TukiY, 180, E.C(0x40506a, .5f * (1 - asa))); Tubu.Akari(E.fg, TukiX, TukiY, 60, E.C(0xc8e8ff, .14f * (1 - asa))); } if (umi > 0) for (int i = 0; i < 4; i++) Tubu.Akari(E.hikari, ox + 60 + i * 90, oy + 690 + (i & 1) * 50, 120, E.C(0x1a9a90, .55f * umi * (.8f + .2f * M.Sin(t + i))));
            for (int i = 0; i < mn; i++) { float a = 1 - miti[i].t / 4; Tubu.Akari(E.fg, miti[i].x, miti[i].y, 6 + 4 * a, E.C(0x58d9b8, .34f * a)); Tubu.Akari(E.hikari, miti[i].x, miti[i].y, 24, E.C(0x2a8a78, .4f * a)); }
            // 見はり塔の灯り
            if (tou > 0 && ToX < E.VW + 60) { float b = tou * (1 - asa); Tubu.Akari(E.fg, ToX, ToY, 16, E.C(0xffd0ec, .8f * b)); Tubu.Akari(E.hikari, ToX, ToY, 60, E.C(0xa04080, .7f * b)); if (toT < .5f) { float a = M.Sin(t * .32f) * .5f + M.PI * .94f; Tubu.Suji(ToX, ToY, ToX + M.Cos(a) * 1000, ToY + M.Abs(M.Sin(a)) * 530, 74, 0xffd8f0, .42f * b); } }
        }
        void Hito(Sp s, Sp nm, float ox, float oy, float a) { E.D(E.bg, s, ox, oy, E.C(0xffffff, a)); E.D(E.bg, nm, ox, oy, E.C(0xffffff, a)); for (float y = oy + 800; y < E.VH; y += 30) E.CutE(E.bg, s, 0, 768, 960, 30, ox, y, E.C(0xffffff, a)); }
        /// <summary>照らされた所へのびる光。hx, hy = 光のもと</summary>
        public void Terasu(float hx, float hy, float hiro) { if (toT <= .05f) return; Tubu.Suji(hx, hy, bx, by, hiro, 0xffe4f4, toT * 1.1f); Tubu.Akari(E.fg, bx, by, 46, E.C(0xffe4f4, .34f * toT)); Tubu.Akari(E.hikari, bx, by, 90, E.C(0xa08898, .8f * toT)); }
        public void KoKaku(bool mae = true) { foreach (var k in ko) { if (k.okure > 0 || k.hikaru != mae) continue; int f = (int)(k.t * (k.dan == 2 ? 5 : 8) + k.p) & 3; if (k.dan == 2) { float q = k.t / 5.2f; Tubu.Akari(E.fg, k.x, k.y, k.hikaru ? 12 - 7 * q : 5, E.C(0x8affd8, (k.hikaru ? .7f : .25f) * (1 - q))); if (q > .3f) continue; } if (k.hikaru) { Tubu.Akari(E.fg, k.x, k.y - 6, 22, E.C(0x58d9b8, .42f)); Tubu.Akari(E.hikari, k.x, k.y - 4, 58, E.C(0x2aa890, .8f)); E.D(ka[f], k.x, k.y, E.C(0xffffff, k.dan == 2 ? .8f : 1), 30); } else E.D(mo[f], k.x, k.y, E.SIRO, 0, 0, k.gyaku > 0); } }
        /// <summary>手前の草</summary>
        public void Mae() { E.D(E.fg, ym, OX, OY, E.C(0xb0b0c0, 1 - asa)); if (asa > 0) E.D(E.fg, am, OX, OY, E.C(0xffffff, asa)); }
    }
}
