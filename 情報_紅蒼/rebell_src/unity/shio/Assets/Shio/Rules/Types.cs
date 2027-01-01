using System;
using System.Collections.Generic;

namespace Shio
{
    /// <summary>1 コマの操作。向きは画面から見た左右と前後</summary>
    public struct Cmd
    {
        public const int LIGHT = 1, HEAVY = 2, JUMP = 4, DODGE = 8, LOCK = 16, KICK = 32, BLUE = 64, CENTER = 128; /// <summary>月の形をかえる：順ぐり、三日月、半月、満月</summary>
        public const int FORM = 256, FORM1 = 512, FORM2 = 1024, FORM3 = 2048;
        /// <summary>press = 押した瞬間、hold = 押しつづけ</summary>
        public float mx, my, cx, cy, cz; public int press, hold;
    }

    /// <summary>出来事。絵・音・画面は、これを見て動く</summary>
    public enum E { Swing, Hit, Guard, Break, Launch, Slam, Ferry, Rise, Wind, Shot, ShotEnd, Swat, Ring, Jump, Jump2, Land, Dodge, Perfect, MoonEnd, Hurt, Dead, Rank, Step, Wave, Clear, Tip, Heal, Shake, Splash, Area, Gate, Seal, Mirror, Orb, Solve, Mote, Full, Blue, BlueEnd, Fading, Drown, Kick, Lip, Jet, Bell, Crumb, Tide, Open, Rise2, Kneel, Melt, Sheath, Touch, Dawn, Say, Form, Pull, Loose, Stick, Throw, Catch, Mato, Plate, Hold }
    public struct Ev { public E k; public V3 p, q; public float a, b; public int i, j; public string s; }

    /// <summary>一打。at = 前へどれだけ、r = 広さ、half = 左右の広がり（ラジアン、3.2 で全部）</summary>
    public struct Blow
    {
        public float dmg, r, half, up, down, push, lift, stun, stop, shake, poise; public bool slam, heavy, kick;
    }

    /// <summary>技の決まり。名前は動きと同じ。あたる時刻は動きの側（hit）が持つ</summary>
    public sealed class Move
    {
        public string id; public Blow[] b; public float reach = 5.5f, near = 1.15f; public bool air, kick; /// <summary>矢を射る技（n 本を、広がり spread で）と、輪の技（1 投げる 2 足もとに置く）</summary>
        public int arrows, ring; public float spread;
        /// <summary>位の点（同じ技をくり返すと、へる）</summary>
        public float style = 1; 
        static Blow B(float dmg, float r, float half, float push, float stop, float stun = 0.42f, float lift = 0) { return new Blow { dmg = dmg, r = r, half = half, push = push, stop = stop, stun = stun, lift = lift, up = 2.0f, down = 0.9f, shake = 0.12f, poise = dmg }; }
        static Move M(string id, float style, float reach, params Blow[] b) { return new Move { id = id, b = b, style = style, reach = reach }; }
        static Move A(string id, float style, params Blow[] b) { for (int i = 0; i < b.Length; i++) { b[i].up = 1.7f; b[i].down = 1.5f; } return new Move { id = id, b = b, style = style, air = true, reach = 3.6f }; }
        public static readonly Dictionary<string, Move> All = new Dictionary<string, Move>();
        static Blow Big(Blow b, float shake = 0.32f) { b.heavy = true; b.shake = shake; b.poise = b.dmg * 1.6f; return b; }
        static Move()
        {
            void Add(Move m) { All[m.id] = m; }
            Add(M("n1", 1.0f, 5.5f, B(9, 2.25f, 1.25f, 1.6f, 0.035f)));
            Add(M("n2", 1.0f, 5.5f, B(9, 2.25f, 1.25f, 1.6f, 0.035f)));
            Add(M("n3", 1.3f, 5.5f, B(7, 2.35f, 1.2f, 1.2f, 0.030f), B(9, 2.35f, 1.2f, 2.6f, 0.045f)));
            Add(M("n4", 1.6f, 5.0f, B(6, 2.5f, 3.2f, 0.4f, 0.022f), B(6, 2.5f, 3.2f, 0.4f, 0.022f), B(6, 2.6f, 3.2f, 0.4f, 0.022f), Big(B(16, 2.8f, 3.2f, 7.5f, 0.090f, 0.8f, 3.2f), 0.40f)));
            Add(M("h1", 1.8f, 4.5f, B(8, 2.35f, 1.3f, 0, 0.040f, 0.9f, 8.4f), Big(B(9, 2.45f, 1.3f, 0, 0.070f, 0.9f, 8.8f))));
            Add(M("h2", 1.7f, 9.0f, B(8, 2.0f, 1.1f, 2.4f, 0.030f), B(8, 2.0f, 1.1f, 2.4f, 0.030f), B(8, 2.0f, 1.2f, 2.4f, 0.030f), Big(B(16, 2.5f, 1.4f, 6.5f, 0.080f, 0.7f, 2.2f))));
            Add(M("h3", 1.9f, 3.0f, B(9, 3.1f, 3.2f, -2.6f, 0.030f), B(9, 3.1f, 3.2f, -2.2f, 0.030f), B(9, 3.2f, 3.2f, -1.6f, 0.030f), Big(B(20, 3.5f, 3.2f, 8.5f, 0.100f, 0.9f, 4.6f), 0.5f)));
            Add(A("a1", 1.4f, B(9, 2.3f, 1.5f, 0, 0.035f, 0.6f, 2.6f)));
            Add(A("a2", 1.4f, B(9, 2.3f, 1.5f, 0, 0.035f, 0.6f, 2.6f)));
            Add(A("a3", 1.9f, B(7, 2.6f, 3.2f, 0, 0.026f, 0.7f, 2.8f), B(7, 2.6f, 3.2f, 0, 0.026f, 0.7f, 2.8f), Big(B(13, 2.7f, 3.2f, 5.5f, 0.080f, 0.9f, 3.6f))));
            // 蹴り：間合いは短いが、守りをくずす力がつよい。青い月：まわりの全部を引きよせてから、はじける
            Move Kk(Move m) { m.kick = true; for (int i = 0; i < m.b.Length; i++) { m.b[i].kick = true; m.b[i].poise = m.b[i].dmg * 3.0f; } Add(m); return m; }
            Kk(M("k1", 1.7f, 5.0f, B(6, 2.1f, 1.5f, 0.6f, 0.030f), Big(B(12, 2.3f, 2.2f, 5.0f, 0.075f, 0.6f)))); Kk(M("k2", 1.8f, 5.0f, B(7, 2.2f, 1.5f, 0.6f, 0.030f), Big(B(15, 2.4f, 2.2f, 7.0f, 0.090f, 0.7f), 0.4f)));
            { var m = M("k3", 2.0f, 4.0f, B(8, 2.2f, 1.4f, 0, 0.040f, 0.9f, 8.4f), Big(B(12, 2.4f, 1.6f, 0, 0.090f, 0.9f, 9.2f), 0.42f)); Kk(m); }
            { var r = Big(B(18, 1.7f, 3.2f, 3.0f, 0.080f, 0.8f, 4.4f), 0.36f); r.up = 1.5f; r.down = 1.6f; Kk(new Move { id = "ryusei", b = new[] { r }, air = true, reach = 8.5f, style = 2.0f }); }
            { var a = B(10, 8.0f, 3.2f, -7.0f, 0.05f, 1.0f); var c = Big(B(46, 8.4f, 3.2f, 7.0f, 0.16f, 1.1f, 6.8f), 0.9f); a.up = c.up = 5; a.poise = 20; c.poise = 90; Add(new Move { id = "aotsuki", b = new[] { a, a, c }, reach = 0, style = 3 }); }
            { var fall = Big(B(12, 1.9f, 3.2f, 0, 0.030f, 0.8f), 0.1f); fall.slam = true; fall.up = 1.4f; fall.down = 2.2f; Add(new Move { id = "ochiru", b = new[] { fall }, air = true, style = 1.2f }); }
            // 半月の弓：遠くへ。近よられると弱い。引きしぼるほど、つよく、つらぬく（hanatsu の力は、ため 0〜3 で変わる）
            Move Yy(string id, float style, int n, float spread, bool air, Blow q) { q.up = q.down = 9; var m = new Move { id = id, b = new[] { q }, style = style, reach = 24, near = 0, arrows = n, spread = spread, air = air }; Add(m); return m; }
            Yy("y1", 1.1f, 1, 0, false, B(10, 0.3f, 3.2f, 1.6f, 0.020f)); Yy("y2", 1.1f, 1, 0, false, B(10, 0.3f, 3.2f, 1.6f, 0.020f)); Yy("y3", 1.7f, 5, 0.42f, false, B(8, 0.3f, 3.2f, 3.4f, 0.024f, 0.55f)); Yy("hanatsu", 1.9f, 1, 0, false, Big(B(16, 0.45f, 3.2f, 5.0f, 0.060f, 0.7f, 2.4f), 0.2f)); Yy("ya", 1.5f, 1, 0, true, B(9, 0.3f, 3.2f, 1.2f, 0.020f));
            // 満月の輪：おそいが、広く、重い。投げると、しばらく前でまわって、もどる
            Add(M("w1", 1.4f, 5.0f, Big(B(15, 3.0f, 1.9f, 3.0f, 0.055f, 0.5f), 0.18f))); Add(M("w2", 1.6f, 5.0f, B(10, 3.1f, 3.2f, 1.0f, 0.035f, 0.5f), Big(B(14, 3.2f, 3.2f, 4.0f, 0.060f, 0.6f), 0.22f)));
            Add(M("w3", 2.0f, 4.5f, Big(B(30, 3.8f, 3.2f, 6.5f, 0.120f, 1.0f, 6.4f), 0.7f))); Add(A("wa", 1.6f, B(9, 2.9f, 3.2f, 0, 0.030f, 0.7f, 2.7f), Big(B(13, 3.0f, 3.2f, 2.0f, 0.055f, 0.8f, 3.2f), 0.2f)));
            { var m = M("wt", 1.6f, 9.0f, B(6, 1.5f, 3.2f, 0, 0.018f, 0.55f, 0)); m.near = 9; m.ring = 1; Add(m); } { var m = A("wn", 0.6f, B(12, 2.0f, 3.2f, 1.0f, 0.040f, 0.6f)); m.ring = 2; m.b[0].down = 2.4f; Add(m); }
            { var land = Big(B(22, 3.4f, 3.2f, 5.0f, 0.110f, 0.9f, 5.2f), 0.75f); land.up = 1.6f; land.down = 1.0f; Add(new Move { id = "otosu", b = new[] { land }, style = 1.9f }); }
        }
    }

    /// <summary>影の種類</summary>
    public sealed class Kind
    {
        public string id; public float hp, r, tall, speed, reach, wind, act, rest, dmg, cool, fly, poise; public int worth; public bool big, shoots, guard, twin;
        public static readonly Kind[] All =
        {
            new Kind { id = "kage", hp = 46, r = 0.34f, tall = 1.45f, speed = 3.9f, reach = 2.0f, wind = 0.62f, act = 0.20f, rest = 0.75f, dmg = 9, cool = 1.7f, poise = 0, worth = 1 },          // 0 小さな影。腕の刃で、とびかかる
            new Kind { id = "kurage", hp = 30, r = 0.36f, tall = 1.0f, speed = 2.2f, reach = 11, wind = 0.95f, act = 0.15f, rest = 1.1f, dmg = 8, cool = 2.8f, fly = 1.35f, poise = 0, worth = 1, shoots = true },   // 1 海月の影。光の玉を打つ。玉は斬り返せる
            new Kind { id = "oo", hp = 300, r = 0.78f, tall = 2.7f, speed = 2.3f, reach = 3.4f, wind = 1.0f, act = 0.26f, rest = 1.25f, dmg = 18, cool = 1.9f, poise = 74, worth = 4, big = true },          // 2 大きな影。くずすまで、ひるまない
            new Kind { id = "mori", hp = 760, r = 0.92f, tall = 3.4f, speed = 2.6f, reach = 3.9f, wind = 1.0f, act = 0.28f, rest = 1.35f, dmg = 17, cool = 1.6f, poise = 90, worth = 9, big = true, guard = true },          // 3 潮守りの影。月の盾は、蹴りか青い月でしか、くずれない
            new Kind { id = "utsushi", hp = 560, r = 0.32f, tall = 1.55f, speed = 4, reach = 3, wind = 0.55f, act = 0.3f, rest = 1.0f, dmg = 10, cool = 1.2f, poise = 0, worth = 0, big = true, twin = true },          // 4 もうひとりのルイ
        };
    }
}
