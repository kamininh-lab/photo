// 灯台の中。一階は灯りの種（油）の倉、二階は灯台守の部屋、いちばん上は灯りの部屋。箱庭を、手前の壁だけ切りとった形で組む
using System;
using System.Collections.Generic;

namespace Hama
{
    public abstract class Heya : Ba
    {
        protected readonly Kata m; uint r = 530102; protected float R() { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return (r & 0xffffff) / 16777216f; } protected float R(float a, float b) { return a + (b - a) * R(); }
        protected Heya(string na) { m = new Kata(na, false, 32768); }
        protected static int E3(int rgb, float k) { return (int)((rgb >> 16 & 255) * k) << 16 | (int)((rgb >> 8 & 255) * k) << 8 | (int)((rgb & 255) * k); }
        /// <summary>点ごとに明るさを変えた四角。下の色 lo、上の色 hi（0〜1）</summary>
        protected void Q2(V3 a, V3 b, V3 c, V3 d, float u0, float v0, float u1, float v1, float lo, float hi) { uint nn = Kata.Muki(V3.Cross(d - a, b - a).Norm), cl = Kata.Kura(m.iro, lo), ch = Kata.Kura(m.iro, hi), k = Kata.K(m.men, m.hikaru, 0, m.kind); m.P(a, nn, cl, u0, v0, k); m.P(b, nn, cl, u1, v0, k); m.P(c, nn, ch, u1, v1, k); m.P(d, nn, ch, u0, v1, k); }
        /// <summary>奥へふくらんだ、まるい壁。a = 横の広さ、b = 奥ゆき。上は闇へ消える</summary>
        protected void Maru(float X, float y, float a, float b, float taka, int men, int rgb, int koshi, int koshiIro, int n = 24)
        {
            float u = 0; for (int i = 0; i < n; i++) { float t0 = M.PI * (1 - i / (float)n), t1 = M.PI * (1 - (i + 1) / (float)n); V3 p = new V3(X + a * M.Cos(t0), y, b * M.Sin(t0)), q = new V3(X + a * M.Cos(t1), y, b * M.Sin(t1)); float L = (q - p).Len * .5f; V3 h1 = new V3(0, 1.1f, 0), h2 = new V3(0, taka * .55f, 0), h3 = new V3(0, taka, 0), h4 = new V3(0, taka + 12, 0); m.Men(koshi, koshiIro); Q2(p, q, q + h1, p + h1, u, 0, u + L, .55f, .55f, .9f); m.Men(men, rgb); Q2(p + h1, q + h1, q + h2, p + h2, u, .55f, u + L, taka * .275f, 1, .85f); Q2(p + h2, q + h2, q + h3, p + h3, u, taka * .275f, u + L, taka * .5f, .85f, 0); Q2(p + h3, q + h3, q + h4, p + h4, u, 0, u + L, .1f, 0, 0); u += L; }      // h4 = 縦持ちの画面でも空が見えないための、上の闇
            m.Men(2, 0xb8a8a0); for (int i = 0; i < n; i++) { float t0 = M.PI * (1 - i / (float)n), t1 = M.PI * (1 - (i + 1) / (float)n); m.Bou(new V3(X + (a - .06f) * M.Cos(t0), y + 1.1f, (b - .06f) * M.Sin(t0)), new V3(X + (a - .06f) * M.Cos(t1), y + 1.1f, (b - .06f) * M.Sin(t1)), .07f, .07f, 4); }
        }
        /// <summary>床。手前のはしは、切り口を見せる</summary>
        protected void Yuka(float X, float y, float a, float b, int men, int rgb, float z0 = -1.4f) { m.kage = 1; for (float x = -a; x < a; x += 1) for (float z = z0; z < b; z += 1) { float cx = x + .5f, cz = M.Max(0, z + .3f); if (cx * cx / (a * a) + cz * cz / (b * b) > 1.06f) continue; m.Men(men, rgb); m.R(new V3(X + x, y, z), new V3(X + x + 1, y, z), new V3(X + x + 1, y, z + 1), new V3(X + x, y, z + 1), 1, (X + x) * .5f, z * .5f); } m.Men(7, E3(rgb, .45f)); Q2(new V3(X - a, y - 1.6f, z0), new V3(X + a, y - 1.6f, z0), new V3(X + a, y, z0), new V3(X - a, y, z0), 0, 0, a, .8f, 0, .8f); m.kage = .62f; }
        /// <summary>壁ぎわに、部屋のまん中を向けて立てる棚。th = 壁の上の角度（0 右、90 奥）</summary>
        protected void Tana(float X, float y, float a, float b, float th, float w, float h, int men, float hikaru, int kind = 2, float mae = .35f)
        {
            float t = th * M.PI / 180; V3 c = new V3(X + (a - mae) * M.Cos(t), y, (b - mae) * M.Sin(t)); var n = new V3(-M.Cos(t) / a, 0, -M.Sin(t) / b).Norm; var s = new V3(-n.z, 0, n.x); V3 p = c - s * (w / 2), q = c + s * (w / 2), up = new V3(0, h, 0), oku = n * -.5f; m.Men(2, 0xb09888); m.Q(p + oku, p, p + up, p + oku + up, 0, 0, .25f, h * .5f, .7f); m.Q(q, q + oku, q + oku + up, q + up, 0, 0, .25f, h * .5f, .7f); m.R(p + up, q + up, q + up + oku, p + up + oku); m.Men(men, 0xffffff, hikaru, kind); m.Q(p, q, q + up, p + up, 0, 0, M.Max(1, M.Floor(w / 2 + .5f)), M.Max(1, M.Floor(h / 2 + .4f)), .8f); m.Men(2, 0xa08878); m.Bou(p + n * .03f, p + n * .03f + up, .06f, .06f, 4); m.Bou(q + n * .03f, q + n * .03f + up, .06f, .06f, 4); m.Bou(p + up + n * .03f, q + up + n * .03f, .07f, .07f, 4);
        }
        /// <summary>壁にかける板（窓、海図、歯車）</summary>
        protected void Kake(float X, float y, float a, float b, float th, float yy, float w, float h, int men, float hikaru = 0, int kind = 0, float mae = .12f) { float t = th * M.PI / 180; V3 c = new V3(X + (a - mae) * M.Cos(t), y + yy, (b - mae) * M.Sin(t)); var n = new V3(-M.Cos(t) / a, 0, -M.Sin(t) / b).Norm; var s = new V3(-n.z, 0, n.x); V3 p = c - s * (w / 2), q = c + s * (w / 2), up = new V3(0, h, 0); m.Men(men, 0xffffff, hikaru, kind); m.Q(p, q, q + up, p + up, 0, 0, 1, 1, 1); }
        protected void Hako_(float x, float y, float z, float s, int men, float h = .8f, bool k = true) { m.Men(men, 0xf0e4d8); m.uv = 1 / s; m.kage = .6f; m.Hako(x - s / 2, y, z - s / 2, x + s / 2, y + s * h, z + s / 2); m.uv = .5f; if (k) K(x - s / 2, z - s / 2, x + s / 2, z + s / 2); }
        protected void Taru(float x, float y, float z, float r_, float h, int rgb = 0xe0c8b0, bool k = true) { m.Men(3, rgb); m.Bou(new V3(x, y, z), new V3(x, y + h * .5f, z), r_ * .86f, r_, 9); m.Bou(new V3(x, y + h * .5f, z), new V3(x, y + h, z), r_, r_ * .86f, 9, true); m.Men(19, 0x8890a0); foreach (var q in new[] { .18f, .8f }) m.Bou(new V3(x, y + h * q - .04f, z), new V3(x, y + h * q + .04f, z), r_ * .98f, r_ * .98f, 9); if (k) K(x - r_, z - r_, x + r_, z + r_); }
        protected void Hikari(float x, float y, float z, float r_, int rgb, float tuyo, float k, int kumi_ = 0, float yure = 0) { akari.Add(new Akari { p = new V3(x, y, z), r = r_, rgb = rgb, tuyo = tuyo, k = k, kumi = kumi_, yure = yure }); }
    }

    public sealed class TouNaka : Heya
    {
        public const float X1 = 200, X2 = 230; const float A1 = 10.5f, B1 = 7.8f, A2 = 7.4f, B2 = 5.4f; readonly Sekai se;
        public TouNaka(Sekai se) : base("naka") { this.se = se; Abura(); Mori(); tatu.Add(m); for (int i = 0; i < kumi.Length; i++) kumi[i] = 1; Ie_ = 1; }
        public override float Taka(float x, float z) { if (x < 215) { if (x > X1 + 7.6f && z < 3.4f) return M.Floor(M.Clamp((x - X1 - 7.6f) / .5f, 0, 6)) * .28f; return 0; } if (x > X2 + 5.2f && z < 2.9f) return M.Floor(M.Clamp((x - X2 - 5.2f) / .5f, 0, 5)) * .28f; return 0; }
        public override bool Tooru(float x, float z, float r_ = .28f) { float X = x < 215 ? X1 : X2, a = x < 215 ? A1 : A2, b = x < 215 ? B1 : B2, u = (x - X) / (a - .9f), v = M.Max(0, z) / (b - 1.0f); return z > -.2f && u * u + v * v < 1 && base.Tooru(x, z, r_); }

        /// <summary>階段。右へ上がっていく</summary>
        void Kaidan(float x, float z0, float z1, int n) { m.kage = .6f; for (int i = 0; i < n; i++) { m.Men(7, 0xe8e0e0); m.Hako(x + i * .5f, 0, z0, x + i * .5f + 3, (i + 1) * .28f, z1, 23); } for (int i = 0; i < n; i += 2) { m.Men(19, 0x9098a8); m.Bou(new V3(x + i * .5f + .1f, i * .28f, z0 + .08f), new V3(x + i * .5f + .1f, i * .28f + 1.1f, z0 + .08f), .035f, .035f, 4); } m.Bou(new V3(x + .1f, 1.1f, z0 + .08f), new V3(x + n * .5f, 1.1f + n * .28f, z0 + .08f), .045f, .045f, 4); K(x + .2f, z0 - .12f, x + n * .5f, z0 + .1f); }

        void Abura()
        {   // 一階：灯りの種をためておく倉。びんの中で、海の夜が青く光っている
            float X = X1; Yuka(X, 0, A1, B1, 23, 0xd8d0dc, -8.4f); Maru(X, 0, A1, B1, 8.5f, 47, 0xb8b4c8, 7, 0xb0a8b8);
            foreach (var t in new[] { 62f, 79, 101, 118 }) Tana(X, 0, A1, B1, t, 2.5f, 2.9f, 41, .24f); Tana(X, 0, A1, B1, 139, 2.3f, 2.9f, 41, .24f); Tana(X, 0, A1, B1, 42, 2.2f, 2.9f, 41, .24f);
            Hikari(X - 2.4f, 1.5f, 5.6f, 5.2f, 0x58d8ff, 1.5f, .35f); Hikari(X + 2.4f, 1.5f, 5.6f, 5.2f, 0x58d8ff, 1.5f, .35f); Hikari(X - 6.2f, 1.5f, 4.0f, 4.6f, 0x58d8ff, 1.3f, .35f); Hikari(X + 6.0f, 1.5f, 4.2f, 4.4f, 0x58d8ff, 1.2f, .35f);
            // まん中の管。びんの光を、上の芯へ吸いあげている
            m.Men(19, 0xb0b8c8); m.Bou(new V3(X, 0, 6.7f), new V3(X, .5f, 6.7f), .95f, .8f, 10, true); m.Men(21, 0x58c8f0, .26f); m.Bou(new V3(X, .5f, 6.7f), new V3(X, 19f, 6.7f), .34f, .34f, 9); m.Men(19, 0x8890a8); for (int i = 0; i < 5; i++) { float a = i * 1.2566f + .2f; m.Bou(new V3(X + M.Cos(a) * .44f, .5f, 6.7f + M.Sin(a) * .44f), new V3(X + M.Cos(a) * .44f, 19f, 6.7f + M.Sin(a) * .44f), .05f, .05f, 4); } for (int i = 0; i < 4; i++) { m.Men(20, 0xffffff, .5f, 2); m.Bou(new V3(X, 1.6f + i * 1.9f, 6.7f), new V3(X, 1.9f + i * 1.9f, 6.7f), .56f, .56f, 9, true); } Hikari(X, 3.6f, 5.4f, 6, 0x80e8ff, 1.1f, .3f); K(X - .9f, 5.8f, X + .9f, 7.6f);
            // 油のかめ（帝国の鉄のたる）、管、木箱
            m.Men(19, 0xc0b8c0); m.Bou(new V3(X - 7.3f, 0, 3.9f), new V3(X - 7.3f, 2.5f, 3.9f), 1.05f, 1.05f, 12, true); m.Men(20, 0xffffff, .5f, 2); m.Bou(new V3(X - 7.3f, 1.9f, 3.9f), new V3(X - 7.3f, 2.1f, 3.9f), 1.08f, 1.08f, 12); m.Men(21, 0x58d0f0, .3f); m.Hako(X - 7.42f, .5f, 2.80f, X - 7.18f, 1.7f, 2.86f); K(X - 8.4f, 2.9f, X - 6.2f, 5); m.Men(19, 0xa0a0b0); m.Bou(new V3(X - 7.3f, 2.5f, 3.9f), new V3(X - 7.3f, 4.6f, 3.9f), .16f, .16f, 7); m.Bou(new V3(X - 7.3f, 4.5f, 3.9f), new V3(X, 4.5f, 6.7f), .13f, .13f, 7);
            Hako_(X + 7.1f, 0, 4.6f, 1.1f, 49); Hako_(X + 6.0f, 0, 5.3f, .95f, 49); Hako_(X + 7.0f, .88f, 4.7f, .85f, 49, .8f, false); Taru(X - 5.3f, 0, 5.2f, .48f, 1.1f); Taru(X - 4.4f, 0, 5.8f, .44f, 1.0f); Hako_(X - 9.0f, 0, 1.6f, .9f, 26); Taru(X + 4.6f, 0, 5.7f, .45f, 1.05f, 0xc8b0a0);
            Kake(X, 0, A1, B1, 28, 1.7f, 1.8f, 1.8f, 43, .14f, 2); Kake(X, 0, A1, B1, 152, 1.9f, 1.5f, 1.5f, 43, .14f, 2); Kaidan(X + 7.6f, 1.2f, 3.3f, 6);
            // 入口の木の扉（左）
            Kake(X, 0, A1, B1, 168, 0, 1.7f, 2.5f, 46); // つり灯り（帝国の灯。暗がりになると消える）
            foreach (var x in new[] { X - 4.6f, X + 4.2f }) { m.Men(19, 0x707888); m.Bou(new V3(x, 4.3f, 3.2f), new V3(x, 16f, 3.2f), .03f, .03f, 4); m.Men(21, 0xfff0c8, .6f); m.Bou(new V3(x, 3.85f, 3.2f), new V3(x, 4.15f, 3.2f), .16f, .16f, 7); m.Men(19, 0xa03038); m.Bou(new V3(x, 4.15f, 3.2f), new V3(x, 4.4f, 3.2f), .34f, .06f, 8); akari.Add(new Akari { p = new V3(x, 3.7f, 2.9f), r = 7.5f, rgb = 0xffd090, tuyo = 2.0f, k = .2f, kumi = 1 }); }
            // 床の、灯守がはって上がった傷
            m.Men(21, 0x3a3440); for (int i = 0; i < 12; i++) { float x = X - 7.4f + i * 1.28f, z = 2.2f + .5f * M.Sin(i * .9f); m.Q(new V3(x, .012f, z), new V3(x + .9f, .012f, z + .05f), new V3(x + .95f, .012f, z + .12f), new V3(x + .05f, .012f, z + .08f), 0, 0, .2f, .05f); m.Q(new V3(x + .2f, .012f, z + .5f), new V3(x + 1.0f, .012f, z + .52f), new V3(x + 1.0f, .012f, z + .58f), new V3(x + .2f, .012f, z + .57f), 0, 0, .2f, .05f); }
        }

        void Mori()
        {   // 二階：灯台守の部屋。帰ってくる人のために、毎晩ととのえてある
            float X = X2; Yuka(X, 0, A2, B2, 25, 0xd8c0a8, -8.4f); Maru(X, 0, A2, B2, 6.5f, 47, 0xe0d4cc, 25, 0xc0a890);
            Kake(X, 0, A2, B2, 90, 1.35f, 2.2f, 1.8f, 45, .30f, 2); m.Men(3, 0xd0b8a0); m.Hako(X - 1.25f, 1.22f, B2 - .5f, X + 1.25f, 1.34f, B2 - .05f); Hikari(X, 1.9f, B2 - 1.3f, 4.2f, 0x7090ff, 1.0f, .4f);
            Kake(X, 0, A2, B2, 122, 1.35f, 1.7f, 1.5f, 48); Tana(X, 0, A2, B2, 58, 1.9f, 2.5f, 42, 0, 0);
            // 机と、日誌と、小さな灯り
            m.Men(3, 0xe0c0a0); m.kage = .6f; m.Hako(X - 4.1f, .78f, 2.9f, X - 2.0f, .90f, 3.9f); foreach (var x in new[] { X - 4.0f, X - 2.2f }) { m.Hako(x, 0, 2.95f, x + .1f, .78f, 3.05f); m.Hako(x, 0, 3.7f, x + .1f, .78f, 3.8f); } K(X - 4.1f, 2.8f, X - 2.0f, 4); m.Men(51, 0xffffff); m.Q(new V3(X - 3.5f, .93f, 3.05f), new V3(X - 2.75f, .93f, 3.05f), new V3(X - 2.75f, 1.03f, 3.6f), new V3(X - 3.5f, 1.03f, 3.6f), 0, .2f, 1, .8f); m.Men(21, 0xffd890, .55f); m.Bou(new V3(X - 2.3f, 1.08f, 3.5f), new V3(X - 2.3f, 1.3f, 3.5f), .09f, .09f, 6); m.Men(19, 0xa8863c); m.Bou(new V3(X - 2.3f, .9f, 3.5f), new V3(X - 2.3f, 1.08f, 3.5f), .13f, .09f, 7); m.Bou(new V3(X - 2.3f, 1.3f, 3.5f), new V3(X - 2.3f, 1.42f, 3.5f), .12f, .04f, 7); Hikari(X - 2.4f, 1.5f, 3.0f, 6.5f, 0xffb868, 2.3f, .3f, 2, .05f);
            // いす
            m.Men(3, 0xc8a888); m.Hako(X - 3.4f, .42f, 2.05f, X - 2.8f, .5f, 2.6f); m.Hako(X - 3.4f, .5f, 2.05f, X - 2.8f, 1.15f, 2.12f); foreach (var x in new[] { X - 3.38f, X - 2.88f }) foreach (var z in new[] { 2.07f, 2.5f }) m.Hako(x, 0, z, x + .07f, .42f, z + .07f); K(X - 3.45f, 2.0f, X - 2.75f, 2.65f);
            // 寝床。ふとんは、きちんとたたんである
            m.Men(3, 0xc0a080); m.Hako(X + 2.0f, 0, 3.0f, X + 4.7f, .42f, 4.1f); m.Men(21, 0xe8e4f0); m.Hako(X + 2.05f, .42f, 3.05f, X + 4.65f, .55f, 4.05f); m.Men(31, 0x9ab0e0); m.Hako(X + 3.5f, .55f, 3.1f, X + 4.6f, .95f, 4.0f); m.Men(21, 0xfff8f0); m.Hako(X + 2.1f, .55f, 3.2f, X + 2.7f, .72f, 3.95f); K(X + 1.9f, 2.9f, X + 4.8f, 4.2f);
            // まるい敷物、ストーブとやかん、壁の外套とぼうし、弁当箱の棚
            m.Men(50, 0xffffff); m.Q(new V3(X - 1.2f, .015f, .9f), new V3(X + 1.4f, .015f, .9f), new V3(X + 1.4f, .015f, 2.9f), new V3(X - 1.2f, .015f, 2.9f), 0, 0, 1, 1); m.Men(19, 0x707078); m.Bou(new V3(X - 5.5f, 0, 1.9f), new V3(X - 5.5f, .8f, 1.9f), .42f, .42f, 9, true); m.Bou(new V3(X - 5.5f, .8f, 2.1f), new V3(X - 5.5f, 5.5f, 2.3f), .1f, .1f, 6); m.Men(21, 0xff9040, .35f); m.Hako(X - 5.68f, .2f, 1.47f, X - 5.32f, .45f, 1.5f); m.Men(19, 0xb8b0a8); m.Bou(new V3(X - 5.5f, .82f, 1.85f), new V3(X - 5.5f, 1.08f, 1.85f), .2f, .14f, 8, true); K(X - 5.95f, 1.45f, X - 5.05f, 2.35f); Hikari(X - 5.4f, .6f, 1.2f, 2.6f, 0xff8040, 1.1f, .5f, 2, .12f);
            { float th = 38 * M.PI / 180; V3 c = new V3(X + (A2 - .2f) * M.Cos(th), 0, (B2 - .2f) * M.Sin(th)); m.Men(2, 0x907868); m.Bou(c + new V3(-.5f, 1.95f, 0), c + new V3(.4f, 1.95f, -.3f), .05f, .05f, 4); m.Men(21, 0x28406c); m.Q(c + new V3(-.45f, .75f, -.1f), c + new V3(.15f, .75f, -.3f), c + new V3(.0f, 1.95f, -.28f), c + new V3(-.3f, 1.95f, -.15f), 0, 0, .3f, .6f, .7f); m.Men(21, 0xf0ece0); m.Bou(c + new V3(.3f, 1.95f, -.35f), c + new V3(.3f, 2.08f, -.35f), .2f, .19f, 8, true); m.Men(21, 0x203050); m.Bou(c + new V3(.3f, 1.93f, -.37f), c + new V3(.3f, 1.98f, -.37f), .25f, .25f, 8, true); }
            Kaidan(X + 5.2f, .9f, 2.8f, 5); m.Men(7, 0x706878); m.Hako(X - 7.4f, -.3f, .6f, X - 5.9f, .02f, 1.5f); // 下への口
            m.Men(40, 0x404050); m.Q(new V3(X - 7.2f, .03f, .7f), new V3(X - 6.1f, .03f, .7f), new V3(X - 6.1f, .03f, 1.4f), new V3(X - 7.2f, .03f, 1.4f), 0, 0, .5f, .4f);
        }
    }

    /// <summary>いちばん上の、灯りの部屋。外には、ほんとうの浜と海が見える</summary>
    public sealed class TouUe : Heya
    {
        public const float X = 50.5f, Y = 13.4f, Z = 21; readonly Sekai se; public float sin = 1;      // sin = 帝国の芯の光
        readonly Kata lens = new Kata("lens", true, 2048);
        public TouUe(Sekai se) : base("ue") { this.se = se; Tukuru(); tatu.Add(m); tatu.Add(lens); tatu.AddRange(se.tatu); mizu.AddRange(se.mizu); }
        public override float Taka(float x, float z) { return Y; }
        public override bool Tooru(float x, float z, float r_ = .28f) { float u = x - X, v = z - Z; return u * u / 26 + v * v / 15 < 1 && base.Tooru(x, z, r_); }
        void Tukuru()
        {
            const float a = 6.6f, b = 5.0f; m.kage = 1; for (float x = -12; x < 12; x += 1) for (float z = -10; z < 5; z += 1) { float cx_ = x + .5f, cz_ = z + .5f; if (z >= 0 && cx_ * cx_ / (a * a) + cz_ * cz_ / (b * b) > 1.02f) continue;      // 手前は、カメラの足もとまで床をのばす（切れ目を見せない）
                 m.Men(19, ((int)(x + z) & 1) == 0 ? 0xa8a0b0 : 0x98909c); m.R(new V3(X + x, Y, Z + z), new V3(X + x + 1, Y, Z + z), new V3(X + x + 1, Y, Z + z + 1), new V3(X + x, Y, Z + z + 1)); }
            const int N = 20; for (int i = 0; i < N; i++) { float t0 = i * 2 * M.PI / N, t1 = (i + 1) * 2 * M.PI / N; V3 p = new V3(X + a * M.Cos(t0), Y, Z + b * M.Sin(t0)), q = new V3(X + a * M.Cos(t1), Y, Z + b * M.Sin(t1)); if (M.Sin(t0) < -.35f) continue; m.Men(20, 0xe0d8e0, .4f, 2); m.R(p - new V3(0, 1.2f, 0), q - new V3(0, 1.2f, 0), q, p, .2f); m.R(q - new V3(0, 1.2f, 0), p - new V3(0, 1.2f, 0), p, q, .2f); bool oku = M.Sin(t0) > -.35f; if (!oku) continue; m.Men(19, 0x8890a0); m.Bou(p, p + new V3(0, 4.6f, 0), .07f, .07f, 5); if (M.Sin(t1) > -.35f) { m.Bou(p + new V3(0, .95f, 0), q + new V3(0, .95f, 0), .06f, .06f, 5); m.Bou(p + new V3(0, 3.1f, 0), q + new V3(0, 3.1f, 0), .035f, .035f, 4); m.Men(19, 0x686878); m.R(p, q, q + new V3(0, .5f, 0), p + new V3(0, .5f, 0), .6f); m.Men(21, 0x902838); m.Bou(p + new V3(0, 4.6f, 0), q + new V3(0, 4.6f, 0), .13f, .13f, 5); m.Men(19, 0x605868); m.Bou(p + new V3(0, 4.6f, 0), new V3(X, Y + 6.6f, Z), .06f, .06f, 4); } }
            // レンズの台と、帝国の芯
            m.Men(19, 0xb8b0c0); m.Bou(new V3(X, Y, Z + .9f), new V3(X, Y + .75f, Z + .9f), 1.35f, 1.15f, 12, true); m.Men(20, 0xffffff, .5f, 2); m.Bou(new V3(X, Y + .5f, Z + .9f), new V3(X, Y + .64f, Z + .9f), 1.27f, 1.24f, 12); m.Men(43, 0xffffff, .2f, 2); m.Q(new V3(X + 2.6f, Y, Z + 2.7f), new V3(X + 4.2f, Y, Z + 2.2f), new V3(X + 4.2f, Y + 1.6f, Z + 2.2f), new V3(X + 2.6f, Y + 1.6f, Z + 2.7f), 0, 0, 1, 1); K(X - 1.3f, Z - .2f, X + 1.3f, Z + 2.2f); K(X + 2.4f, Z + 1.9f, X + 4.4f, Z + 3); Hako_(X - 4.0f, Y, Z + 1.9f, .8f, 26);
        }
        public override void Tomosu(float t, float teikoku = 1)
        {
            // ゆっくり回るレンズ。芯の光で明るくなる
            lens.Clear(); float cz = Z + .9f; const int N = 8; for (int i = 0; i < N; i++) { float a = t * .32f + i * 2 * M.PI / N, d = 2 * M.PI / N * .46f; V3 p = new V3(X + M.Cos(a - d) * 1.0f, Y + .8f, cz + M.Sin(a - d) * 1.0f), q = new V3(X + M.Cos(a + d) * 1.0f, Y + .8f, cz + M.Sin(a + d) * 1.0f), u = new V3(0, 2.1f, 0); lens.Men(44, E3(0xd0dcf0, .30f + .70f * M.C1(sin * 3)), .5f * sin, 2); lens.Q(q, p, p + u, q + u, 0, 0, 1, 1); lens.Q(p, q, q + u, p + u, 0, 0, 1, 1); lens.Men(19, 0xc0a860); lens.Bou(p, p + u, .05f, .05f, 4); } lens.Men(19, 0xc0a860); lens.Bou(new V3(X, Y + 2.9f, cz), new V3(X, Y + 3.25f, cz), 1.1f, .5f, 10, true); lens.Bou(new V3(X, Y + .75f, cz), new V3(X, Y + .82f, cz), 1.12f, 1.12f, 10, true); lens.Men(21, E3(0xffd0b0, .3f + .7f * sin), .7f * sin); lens.Bou(new V3(X, Y + 1.2f, cz), new V3(X, Y + 2.4f, cz), .26f, .26f, 7, true); lens.Men(20, 0xffffff, .6f * sin, 2); lens.Bou(new V3(X, Y + 1.0f, cz), new V3(X, Y + 1.2f, cz), .34f, .34f, 7, true);
            base.Tomosu(t, teikoku); if (sin > .02f) { Koma.Tomosu(new V3(X, Y + 1.9f, cz - 1.6f), 9, 0xffd8a0, 2.6f * sin, .2f); Koma.Maru(new V3(X, Y + 1.85f, cz), 2.6f, 0xffe0a0, .5f * sin, 1.4f); } se.Ie_ = Ie_; se.Tomosu(t, teikoku);
        }
    }
}
