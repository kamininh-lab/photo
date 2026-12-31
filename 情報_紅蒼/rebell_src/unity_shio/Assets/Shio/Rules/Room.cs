using System;
using System.Collections.Generic;

namespace Shio
{
    /// <summary>引き潮の宮の形。海から百メートル立つ塔（芯）のまわりを、右まわりに登っていく。角度は度で、0 = 北（+z）、90 = 東（+x）。絵の側も、同じ数字から形を作る</summary>
    public sealed partial class Room
    {
        /// <summary>柱。y = 根もと、h = 高さ</summary>
        public struct Pillar { public float x, y, z, r, h; public int a; }
        /// <summary>場（丸い床）。c = まん中（y は床の高さ）、dir = 塔から見た向き、pool = 池の半径、gaps = ふちの切れ目、shut = 月の帳が下りて、出られない</summary>
        public sealed class Hall { public string id; public V3 c, pc; public float R, dir, pool; public readonly List<V3> gaps = new List<V3>(); public bool shut; public float veil; }
        /// <summary>足場。p = 上の面のまん中。r があれば丸、無ければ四角（hx・hz、c・s = 向き）。thick = 厚み
        ///   kind 0 石 1 月の足場（青い月の光の中だけ） 2 くずれる段 3 運ばれる段 4 光の段（ついたり消えたり） 5 場に置かれた石 6 祭壇 7 沖の岩（題の画面だけ） 8 足もとの輪 9 的の段（的を射ると、しばらく出る）</summary>
        public sealed class Slab { public int kind, a, grp, id; public V3 p, d, p0; public float hx, hz, c = 1, s, r, thick = 0.55f, t, ph, dur = 1; public bool off; /// <summary>見える濃さ（0〜1）と、ゆれ、光の段の残り時間（1〜0）</summary>
            public float see = 1, shake, left = 1; public bool Firm { get { return kind == 0 || kind == 5 || kind == 6; } } }
        /// <summary>塔の壁にそって登る大きな段。角度 a0→a1 で、高さ y0→y1。壁から r1 まで</summary>
        public struct Arc { public float a0, a1, r1, y0, y1; public int a; }
        /// <summary>まっすぐな段。p→q、w = 半分の幅</summary>
        public struct Ramp { public V3 p, q; public float w; public int a; }
        /// <summary>月の鈴。空中で蹴ると、はね上がる</summary>
        public sealed class Bell { public V3 p; public int a, id; /// <summary>鎖の長さ</summary>
        public float t, len; }
        /// <summary>潮吹きの穴。乗ると、少しして吹き上げる。h = どこまで上がるか</summary>
        public sealed class Jet { public V3 p; public float h, r = 1.0f, t; public int a, st, id, way; public Slab on; }
        /// <summary>三日月の振り子。piv = つり元、len = 長さ、dir = ゆれる向き</summary>
        public sealed class Swing { public V3 piv, p; public float len, dir, w, ph, amp, now, hold, hk; public int a; }
        /// <summary>道しるべ。k 0 歩く・跳ぶ 1 月の足場 2 鈴 3 潮吹き 4 運ばれる段 5 光の段 7 輪で登る高い段 8 的の段</summary>
        public struct Way { public V3 p; public int k; public Slab s; public Bell b; public Jet j; }

        /// <summary>登り道に立つ影の、置き場所</summary>
        public struct Post { public V3 p; public int kind, a; } public readonly List<Post> posts = new List<Post>(); void K(int kind, float deg, float r, float y) { posts.Add(new Post { p = C(deg, r, y), kind = kind, a = A }); }
        public const float VOID = -999, STEP = 0.42f, TOP = 100; public readonly List<Hall> halls = new List<Hall>(); public readonly List<Pillar> pillars = new List<Pillar>(); public readonly List<Slab> slabs = new List<Slab>(); public readonly List<Arc> arcs = new List<Arc>(); public readonly List<Ramp> ramps = new List<Ramp>(); public readonly List<Bell> bells = new List<Bell>(); public readonly List<Jet> jets = new List<Jet>(); public readonly List<Swing> swings = new List<Swing>(); public readonly List<Way>[] ways = new List<Way>[6];
        /// <summary>海の高さ。宮が沈むと、上がってくる</summary>
        public float sea = 0; /// <summary>沖の岩。題の画面で、ルイが塔を見上げる所</summary>
        public Slab iwa;
        public static V3 C(float deg, float r, float y) { float t = deg * Mt.D2R; return new V3(MathF.Sin(t) * r, y, MathF.Cos(t) * r); }
        static readonly float[] CY = { -8, 0, 5, 16, 36, 56, 76, 86, 91, 94, 97, 99, 100 }, CR = { 13, 10.4f, 9.3f, 8.7f, 8.3f, 7.9f, 7.3f, 6.3f, 6.7f, 8.4f, 11.2f, 13.6f, 14.5f };
        /// <summary>その高さの、塔の太さ（半径）。頂より上は 0</summary>
        public static float Core(float y) { if (y >= TOP) return 0; if (y <= CY[0]) return CR[0]; for (int i = 1; i < CY.Length; i++) if (y < CY[i]) { float t = (y - CY[i - 1]) / (CY[i] - CY[i - 1]); t = t * t * (3 - 2 * t); return CR[i - 1] + (CR[i] - CR[i - 1]) * (i < 7 ? (y - CY[i - 1]) / (CY[i] - CY[i - 1]) : t * 0.4f + (y - CY[i - 1]) / (CY[i] - CY[i - 1]) * 0.6f); } return 0; }
        /// <summary>場の中の点。u = 右まわりの向き、v = 外の向き</summary>
        public static V3 At(Hall h, float u, float v, float y = 0) { var o = V3.Dir(h.dir * Mt.D2R); var t = new V3(o.z, 0, -o.x); return h.c + t * u + o * v + V3.up * y; }
        public static float Deg(V3 p) { return MathF.Atan2(p.x, p.z) / Mt.D2R; }

        // ---- 組み立て ----
        int A; Hall H(string id, V3 c, float R, float dir) { var h = new Hall { id = id, c = c, pc = c, R = R, dir = dir }; halls.Add(h); return h; }
        void W(V3 p, int k = 0, Slab s = null, Bell b = null, Jet j = null) { ways[A].Add(new Way { p = p, k = k, s = s, b = b, j = j }); }
        Slab S(float deg, float r, float y, float rad, int kind = 0, bool way = true) { var s = new Slab { kind = kind, a = A, id = slabs.Count, p = C(deg, r, y), r = rad, ph = slabs.Count * 0.37f, thick = kind == 0 ? 0.9f : kind == 2 ? 0.45f : 0.3f }; s.p0 = s.p; slabs.Add(s); if (way) W(s.p, kind == 1 ? 1 : kind == 4 ? 5 : kind == 9 ? 8 : 0, s); return s; }
        Slab Stone(int h, float u, float v, float hx, float hz, float top, float yaw, int kind = 5) { var q = At(halls[h], u, v, top); float y = halls[h].dir * Mt.D2R + yaw; var s = new Slab { kind = kind, a = h, id = slabs.Count, p = q, p0 = q, hx = hx, hz = hz, c = MathF.Cos(y), s = MathF.Sin(y), thick = top }; slabs.Add(s); return s; }
        void Dan(float a0, float a1, float y0, float y1, float r1 = 15) { arcs.Add(new Arc { a0 = a0, a1 = a1, y0 = y0, y1 = y1, r1 = r1, a = A }); int n = Math.Max(2, (int)((a1 - a0) / 9)); for (int i = 0; i <= n; i++) { float t = i / (float)n, y = y0 + (y1 - y0) * t; W(C(a0 + (a1 - a0) * t, (Core(y) + r1) * 0.5f + 0.3f, y)); } }
        /// <summary>輪でしか登れない、高い段（遠い段）</summary>
        void R7(Slab s) { W(s.p, 7, s); }
        Bell B(float deg, float r, float y, float len = 6.4f) { var b = new Bell { p = C(deg, r, y), a = A, id = bells.Count, len = len }; bells.Add(b); W(b.p, 2, null, b); return b; }
        Jet J(Slab s, float h, float r = 1.0f) { var j = new Jet { p = s.p, h = h, r = r, a = A, id = jets.Count, on = s, way = ways[A].Count }; jets.Add(j); W(j.p, 3, s, null, j); return j; }
        void Yure(float deg, float r, float y, float len, float w, float ph) { var q = new Swing { piv = C(deg, r, y + len), len = len, dir = deg * Mt.D2R, w = w, ph = ph, amp = 0.95f, a = A }; swings.Add(q); }

        public static Room Temple()
        {
            var o = new Room(); for (int i = 0; i < 6; i++) o.ways[i] = new List<Way>(); var H0 = o.H("nagisa", new V3(0, 0, -44), 14.5f, 180); o.H("shio", C(63, 19, 16), 13, 63); o.H("tama", C(303, 19, 36), 13, 303); o.H("kagami", C(183, 19, 56), 13, 183); o.H("mori", C(63, 19, 76), 13.5f, 63); o.H("tsuki", new V3(0, TOP, 0), 14.5f, 28);

            // 一 渚の庭から、潮の間へ（海から 16 m）：大きな段、浮き石、潮吹き
            o.A = 0; o.W(new V3(0, 0, -30.5f)); o.ramps.Add(new Ramp { p = new V3(0, 0, -30.6f), q = new V3(0, 1.2f, -18), w = 2.7f, a = 0 }); o.W(new V3(0, 0.6f, -24)); o.S(180, 14.4f, 1.2f, 4.2f); o.Dan(190, 232, 1.2f, 5.2f); o.S(240, 13.4f, 5.2f, 2.1f);
            o.S(259, 13.9f, 6.2f, 1.5f); o.S(278, 13.3f, 7.2f, 1.5f); o.J(o.S(297, 13.5f, 8.0f, 2.1f, 0, false), 6.6f); o.S(317, 13.3f, 12.8f, 2.3f); o.Dan(325, 352, 12.8f, 15.0f); o.S(359, 13.3f, 15.0f, 1.9f);
            // 二 潮の間（青い月の足場で、池の上を登る）から、月の玉の間へ：月の鈴、くずれる段
            o.A = 1; var h1 = o.halls[1]; h1.pc = At(h1, 0, 1.4f); h1.pool = 5.2f; for (int k = 0; k < 7; k++) { float t = (150 + k * 57) * Mt.D2R; var q = h1.pc + new V3(MathF.Sin(t) * 3.5f, 1.05f + k * 1.12f, MathF.Cos(t) * 3.5f); var s = new Slab { kind = 1, a = 1, id = o.slabs.Count, p = q, p0 = q, r = 1.25f, thick = 0.3f, off = true }; o.slabs.Add(s); o.W(q, 1, s); }
            { var q = At(h1, 0, -4.9f, 8.3f); var s = new Slab { kind = 1, a = 1, id = o.slabs.Count, p = q, p0 = q, r = 1.25f, thick = 0.3f, off = true }; o.slabs.Add(s); o.W(q, 1, s); }
            o.S(63, 10.7f, 24.6f, 2.7f); o.Dan(74, 101, 24.6f, 27.4f); o.S(108, 12.8f, 27.4f, 2.1f); o.B(119, 13.6f, 30.6f); o.S(131, 13.2f, 32.4f, 2.1f); o.B(147, 14.0f, 34.6f); o.B(166, 14.3f, 35.0f); o.S(186, 13.4f, 33.8f, 2.2f);
            o.S(204, 13.6f, 34.4f, 1.35f, 2); o.S(222, 13.1f, 35.0f, 1.35f, 2); o.S(240, 13.6f, 35.6f, 1.35f, 2);
            // 三 月の玉の間から、月鏡の間へ：運ばれる段と振り子、大きな潮吹き
            o.A = 2; o.Dan(343, 376, 36, 39.6f); o.S(384, 13.3f, 39.6f, 2.3f); { const int n = 7; for (int k = 0; k < n; k++) { var s = o.S(396, 13.3f, 40, 1.4f, 3, false); s.ph = k / (float)n; } o.W(C(399, 13.3f, 40.6f), 4); o.W(C(420, 13.3f, 43.8f), 4); o.W(C(444, 13.3f, 47.2f), 4); o.W(C(466, 13.3f, 50.2f), 4); }
            o.Yure(418, 13.3f, 44.4f, 5.0f, 2.1f, 0); o.Yure(445, 13.3f, 48.2f, 5.0f, 2.1f, 1.6f); { var s = o.S(478, 13.2f, 50.6f, 2.4f); o.J(s, 7.4f); }
            // 四 月鏡の間から、潮守りの座へ：光の段、輪で登る高い段、的を射ると出る段、鈴
            o.A = 3; o.Dan(223, 246, 56, 58.6f); o.S(253, 13.3f, 58.6f, 2.1f); o.S(271, 13.4f, 59.7f, 1.45f, 4).grp = 0; o.S(288, 13.0f, 60.9f, 1.45f, 4).grp = 1; o.S(305, 13.5f, 62.1f, 1.45f, 4).grp = 0; o.S(322, 13.3f, 62.9f, 2.1f); o.R7(o.S(341, 13.2f, 68.3f, 2.2f, 0, false)); o.S(355, 13.5f, 69.8f, 1.35f, 9).grp = 11; o.S(366.5f, 13.4f, 71.6f, 1.35f, 9).grp = 11; o.Mt1(1, 11, C(361, 25.5f, 72.4f)); o.B(372, 14.5f, 75.4f, 9.0f);
            // 五 潮守りの座から、頂へ：潮が追ってくる
            o.A = 4; o.Dan(105, 138, 76, 79.4f); o.S(150, 13.4f, 80.2f, 1.45f, 2); o.S(166, 13.2f, 81.0f, 1.45f, 2); o.Dan(176, 208, 81.6f, 85.0f); o.J(o.S(218, 13.4f, 85.0f, 2.3f, 0, false), 6.6f); o.S(238, 13.8f, 89.8f, 2.3f); o.B(253, 14.6f, 92.6f, 2.6f); o.B(269, 15.6f, 93.4f, 2.6f); o.S(286, 16.6f, 92.8f, 2.3f); { var s = o.S(328, 17.4f, 95.4f, 2.6f, 0, false); o.R7(s); o.J(s, 10.5f, 1.4f); } o.Mt1(2, 21, C(233, 25, 91.2f)); o.Mt1(2, 22, C(312, 29, 97.0f));
            o.A = 5; o.W(new V3(0, TOP, 0));
            // 月の玉の間：弓の謎。となりあう三つのアーチの中に、満ち欠けのちがう的が一つずつ（左から 満月・三日月・半月）
            { var h = o.halls[2]; o.A = 2; int[] mk = { 3, 1, 2 }; for (int i = 0; i < 3; i++) { float t = (14.5f + 29 * i) * Mt.D2R, r = h.R + 0.9f; o.Mt1(0, 1, At(h, MathF.Sin(t) * r, MathF.Cos(t) * r, i == 1 ? 3.7f : 3.3f), mk[i]); } }
            // 登り道の影：大階段で行く手をふさぐ。ふちの外へ蹴れば、海へ落ちて帰る。海月は、段の外に浮いて、光の玉を打つ
            o.A = 0; o.K(0, 221, 12.4f, 4.2f); o.K(0, 336, 12.2f, 13.7f); o.K(0, 345, 13.0f, 14.5f); o.A = 1; o.K(0, 90, 12.4f, 26.3f); o.K(1, 97, 18.0f, 26.6f); o.A = 2; o.K(0, 356, 12.4f, 37.5f); o.K(0, 366, 12.8f, 38.6f); o.K(1, 372, 18.2f, 38.8f); o.K(1, 409, 19.8f, 42.0f); o.K(1, 431, 20.4f, 45.2f); o.K(1, 456, 19.8f, 48.6f); o.A = 3; o.K(1, 236, 18.0f, 57.2f); o.K(0, 239, 12.3f, 57.9f); o.K(1, 344, 18.0f, 68.0f); o.A = 4; o.K(0, 124, 12.4f, 78.0f); o.K(0, 192, 12.0f, 83.4f); o.K(0, 199, 13.0f, 84.1f);

            // ふちの切れ目：道がぶつかる所
            H0.gaps.Add(new V3(0, 0, -29.5f)); void Gap(int h, float deg) { var q = C(deg, 13.3f, o.halls[h].c.y); o.halls[h].gaps.Add(q); } Gap(1, 379); Gap(2, 258); Gap(2, 347.5f); Gap(3, 139); Gap(3, 227.5f); Gap(4, 378); Gap(4, 109); o.halls[5].gaps.Add(C(328, 14.5f, TOP));
            // 柱：外へ向いた側に。塔のそばと、切れ目のそばには置かない
            for (int a = 0; a < 5; a++) { var h = o.halls[a]; int n = a == 0 ? 8 : 9; for (int i = 0; i < n; i++) { float t = a == 0 ? (i + 0.5f) * 360f / n : h.dir - 116 + 232f * i / (n - 1), r = a == 0 ? 11.2f : h.R - 1.15f; var q = h.c + V3.Dir(t * Mt.D2R) * r; bool near = false; foreach (var g in h.gaps) near |= (g - q).Flat < 3.4f; if (near || a > 0 && q.Flat < 12.5f) continue; float[] h0 = { 6.4f, 6.4f, 2.3f, 6.4f, 1.1f, 6.4f, 3.4f, 6.4f }; o.pillars.Add(new Pillar { x = q.x, y = h.c.y, z = q.z, r = 0.55f, h = a == 0 ? h0[i] : a == 4 ? 7.4f : (i * 5 + a * 3) % 7 == 0 ? 2.4f : 6.4f, a = a }); } }

            // 渚の庭
            o.Stone(0, -7.4f, -5.2f, 1.7f, 1.2f, 1.05f, 0.5f); o.Stone(0, 7.8f, -3.2f, 1.3f, 1.6f, 1.05f, -0.35f); o.Stone(0, 6.6f, 6.0f, 1.2f, 1.2f, 0.75f, 0.2f); o.seal = new V3(0, 0, -44 + 13.3f);
            // 泉
            o.springs.Add(At(h1, -8.0f, 5.2f)); o.springs.Add(At(h1, 8.0f, 5.2f)); o.springs.Add(At(o.halls[2], 0, 9.6f)); o.springs.Add(At(o.halls[3], -7.4f, 7.0f)); o.springs.Add(At(o.halls[4], 0, 10.4f));
            // 月の玉の間
            { var h = o.halls[2]; o.sockets.Add(At(h, -6.4f, 5.0f)); o.sockets.Add(At(h, 6.4f, 5.0f)); o.orbs.Add(new Orb()); o.orbs.Add(new Orb()); }
            // 月鏡の間
            { var h = o.halls[3]; o.Kagami(h); o.Stone(3, 8.6f, 4.4f, 1.2f, 1.5f, 0.95f, 0.3f); }
            // 頂：祭壇（はじまりの石）
            o.Stone(5, 0, 11.0f, 2.6f, 0.9f, 0.7f, 0, 6);
            // 光の記憶：各層の場に一つ、登り道に一つ
            o.motes.Add(new V3(-7.8f, 2.2f, -44 + 3.2f)); o.motes.Add(C(297, 17.6f, 10.4f)); o.motes.Add(h1.pc + V3.up * 5.6f); o.motes.Add(C(157, 17.4f, 36.4f)); o.motes.Add(At(o.halls[2], 0, 6.2f, 3.0f)); o.motes.Add(C(432, 16.6f, 48.2f)); o.motes.Add(At(o.halls[3], 8.6f, 4.4f, 3.0f)); o.motes.Add(C(323, 17.0f, 65.6f)); o.motes.Add(C(218, 17.2f, 88.0f)); { var q = new V3(-34, 0.55f, -138); o.slabs.Add(o.iwa = new Slab { kind = 7, id = o.slabs.Count, p = q, p0 = q, r = 1.6f, off = true }); } o.slabs.Add(o.plate = new Slab { kind = 8, a = -1, id = o.slabs.Count, r = 1.25f, thick = 0.12f, off = true }); o.Reset(); return o;
        }

        // ---- 歩ける所 ----
        /// <summary>いま立っている（または真下の）場。無ければ -1</summary>
        public int On(V3 p, float up = 14) { for (int i = 0; i < halls.Count; i++) { var h = halls[i]; float dy = p.y - h.c.y; if (dy > -0.6f && dy < up && (p - h.c).Flat < h.R + 0.3f) return i; } return -1; }
        public static bool In(Slab b, V3 p, float m) { float dx = p.x - b.p.x, dz = p.z - b.p.z; if (b.r > 0) return dx * dx + dz * dz < (b.r + m) * (b.r + m); float u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; return MathF.Abs(u) < b.hx + m && MathF.Abs(v) < b.hz + m; }
        /// <summary>大きな段の上なら、その高さ</summary>
        static bool OnArc(in Arc q, V3 p, float m, out float y) { y = 0; float l = p.Flat; if (l > q.r1 + m || l < 3) return false; float mid = (q.a0 + q.a1) * 0.5f, half = (q.a1 - q.a0) * 0.5f, d = Mt.Wrap((Deg(p) - mid) * Mt.D2R) / Mt.D2R, e = m / l / Mt.D2R; if (MathF.Abs(d) > half + e) return false; y = q.y0 + (q.y1 - q.y0) * Mt.Sat((d + half) / (2 * half)); return true; }
        static bool OnRamp(in Ramp q, V3 p, float m, out float y) { y = 0; var d = (q.q - q.p).Ground; float l = d.Len; d = d * (1 / l); var v = (p - q.p).Ground; float t = V3.Dot(v, d); if (t < -m || t > l + m || MathF.Abs(v.x * d.z - v.z * d.x) > q.w + m) return false; y = q.p.y + (q.q.y - q.p.y) * Mt.Sat(t / l); return true; }
        /// <summary>足もとの面。いまの高さ＋一段より下で、いちばん高い面。何も無ければ VOID</summary>
        public float Floor(V3 p, out Slab on, float r = 0.15f)
        {
            float top = p.y + STEP, g = VOID; on = null; for (int i = 0; i < halls.Count; i++) { var h = halls[i]; if (h.c.y > top || h.c.y <= g) continue; float d = (p - h.c).Flat; if (d > h.R + r) continue; if (h.pool > 0 && (p - h.pc).Flat < h.pool - r) { if (h.c.y - 3 > g) g = h.c.y - 3; } else g = h.c.y; }
            for (int i = 0; i < arcs.Count; i++) { var q = arcs[i]; if (q.y0 > top || q.y1 <= g) continue; if (OnArc(q, p, r, out float y) && y <= top && y > g) g = y; } for (int i = 0; i < ramps.Count; i++) if (OnRamp(ramps[i], p, r, out float y) && y <= top && y > g) g = y;
            for (int i = 0; i < slabs.Count; i++) { var b = slabs[i]; if (b.off || b.p.y > top || b.p.y <= g) continue; if (In(b, p, r)) { g = b.p.y; on = b; } } return g;
        }
        public float Floor(V3 p, float r = 0.15f) { return Floor(p, out _, r); }
        public bool InPool(V3 p, float m = 0) { for (int i = 0; i < halls.Count; i++) { var h = halls[i]; if (h.pool > 0 && MathF.Abs(p.y - h.c.y) < 6 && (p - h.pc).Flat < h.pool + m) return true; } return false; }
        static bool Open(Hall h, V3 p) { for (int i = 0; i < h.gaps.Count; i++) { var g = (h.gaps[i] - h.c).Ground; var v = (p - h.c).Ground; if (MathF.Abs(Mt.Wrap(v.Yaw - g.Yaw)) * h.R < 2.5f) return true; } return false; }
        static bool Out(ref V3 p, float cx, float cz, float w) { float dx = p.x - cx, dz = p.z - cz, q = dx * dx + dz * dz; if (q >= w * w) return false; float d = MathF.Sqrt(q); if (d < 1e-4f) { dx = 1; dz = 0; d = 1; } p.x = cx + dx / d * w; p.z = cz + dz / d * w; return true; }
        /// <summary>塔・ふち・柱・石の横から押し出す。area = 影と玉は、自分の場から出ない（-1 はどこでも）</summary>
        public bool Push(ref V3 p, float r, int area = -1)
        {
            bool hit = false; for (int n = 0; n < 2; n++)
            {
                float co = Core(p.y + 0.6f); if (co > 0 && Out(ref p, 0, 0, co + r)) hit = true;
                for (int i = 0; i < halls.Count; i++)
                {
                    if (area >= 0 && i != area) continue; var h = halls[i]; float dy = p.y - h.c.y, d = (p - h.c).Flat; bool lk = area >= 0 || h.shut; if (area < 0 && (dy < -0.5f || dy > (lk ? 13 : 0.55f) || d > h.R + 0.05f)) { if (dy < -STEP && dy > -3.2f && d < h.R + r && d > h.R - 1.6f && area < 0) { var q = (p - h.c).Ground.Unit * (h.R + r); p.x = h.c.x + q.x; p.z = h.c.z + q.z; hit = true; } continue; }
                    float lim = h.R - 0.35f - r; if (d > lim && (lk || !Open(h, p))) { var q = (p - h.c).Ground.Unit * lim; p.x = h.c.x + q.x; p.z = h.c.z + q.z; hit = true; } if (area >= 0 && h.pool > 0 && Out(ref p, h.pc.x, h.pc.z, h.pool + r + 0.2f)) hit = true;
                }
                for (int i = 0; i < pillars.Count; i++) { var q = pillars[i]; if (p.y > q.y + q.h || p.y < q.y - 1.4f) continue; if (Out(ref p, q.x, q.z, q.r + r)) hit = true; }
                foreach (var m in mirrors) if (p.y < m.p.y + 2.2f && p.y > m.p.y - 1 && Out(ref p, m.p.x, m.p.z, 0.62f + r)) hit = true;
                for (int i = 0; i < slabs.Count; i++)
                {
                    var b = slabs[i]; if (b.off || p.y > b.p.y - STEP || p.y < b.p.y - MathF.Max(b.thick, 1.15f)) continue; if (b.r > 0) { if (b.kind == 0 && Out(ref p, b.p.x, b.p.z, b.r + r)) hit = true; continue; }
                    float dx = p.x - b.p.x, dz = p.z - b.p.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c, a = b.hx + r - MathF.Abs(u), c = b.hz + r - MathF.Abs(v); if (a <= 0 || c <= 0) continue; hit = true; if (a < c) u += u < 0 ? -a : a; else v += v < 0 ? -c : c; p.x = b.p.x + u * b.c + v * b.s; p.z = b.p.z - u * b.s + v * b.c;
                }
            }
            return hit;
        }
        /// <summary>頭の上の床（場の裏）。そこより上へは行けない</summary>
        public float Roof(V3 p) { float g = 1e9f; for (int i = 0; i < halls.Count; i++) { var h = halls[i]; float b = h.c.y - 1.4f; if (b < g && p.y + 0.8f < b && (p - h.c).Flat < h.R) g = b; } return g; }
        /// <summary>光の玉が、消える所（塔の中、床の下）</summary>
        public bool Shut(V3 p) { return p.Flat < Core(p.y) || p.y < Floor(p + V3.up * 0.3f, 0) + 0.04f; }
        /// <summary>いまの所から、つぎの道しるべ。at = その層の道の、何番めまで来たか</summary>
        public int Along(int a, V3 p, int from) { var L = ways[a]; int best = from; for (int i = from; i < L.Count && i < from + 9; i++) { var q = L[i]; if (q.k == 3) continue; float dy = p.y - q.p.y; if ((p - q.p).Flat < (q.k == 2 ? 2.2f : q.s != null && q.s.r > 0 ? q.s.r + 0.5f : 2.6f) && dy > (q.k == 2 ? -1.2f : -0.6f) && dy < 3.2f) best = i + 1; } return best; }
    }
}
