using System;
using System.Collections.Generic;

namespace Tsuru
{
    /// <summary>1 コマの操作。向きは画面から見た左右と前後</summary>
    public struct Cmd
    {
        public const int LIGHT = 1, HEAVY = 2, DODGE = 4, YAKU = 8, LOCK = 16, NEXT = 32, SKIP = 64;
        public float mx, my, cx, cy, cz; public int press, hold; public int pick; public bool auto;
    }

    /// <summary>あたりの中身</summary>
    /// <summary>一打。big = 大札（守りをくずす技）の一部</summary>
    public struct Blow { public float dmg, push, lift, stun; public bool heavy, sweep, big; public int from; }

    /// <summary>出来事。見た目と音と画面は、これを見て動く</summary>
    public enum E
    {
        Fan, Ring, Line, Slab, Burst, Swing, Hit, Block, Break, Kill, Ferry, Chain, Rise, Glint, Mark, Unmark, Shot, ShotEnd, Swat, Boom, Call, Called, Dodge, Perfect, Hurt, Shield, Card, Lose, Pick, Yaku, Crane, Sanko, SankoHit, Heal, Combo, Count,
        Say, Hush, Ask, Title, Goal, Check, Music, Snd, Fade, Prop, Bars, Area, Voice, Shake, Fail, Clear, Boss, Memory, Save, Slam, Swipe, Stroke, Plate, Fire, Step, Down, Bell, Letter, Tip, Wind, Flock, Paper, Clash, End
    }
    public struct Ev
    {
        public E k; public V3 p, q; public float a, b, c; public int i, j; public string s, t;
    }

    /// <summary>霊の種類ごとの数字</summary>
    public sealed class Kind
    {
        public string id; public float hp, speed, r = 0.34f, reach, arc = 0.9f, wind, act = 0.16f, rest, dmg, weight = 1, tall = 1.65f, cool = 2.4f, fly, keep; public int cost = 1, worth = 1; public bool guard, big, noflinch;
        public static readonly Kind[] All =
        {
            new Kind { id = "ashi", hp = 13, speed = 3.5f, reach = 2.35f, arc = 0.42f, wind = 0.78f, rest = 0.8f, dmg = 7, cool = 2.6f },                                        // 0 足軽（やり）
            new Kind { id = "ban", hp = 20, speed = 4.0f, reach = 1.9f, arc = 1.0f, wind = 0.62f, rest = 0.75f, dmg = 9, cool = 2.3f },                                        // 1 番士（刀）
            new Kind { id = "yumi", hp = 10, speed = 2.9f, reach = 16, arc = 3, wind = 1.15f, rest = 1.0f, dmg = 6, cool = 3.4f, keep = 9 },                                    // 2 弓
            new Kind { id = "koshi", hp = 18, speed = 4.6f, reach = 1.6f, arc = 1.1f, wind = 0.55f, rest = 0.9f, dmg = 8, cool = 3.2f, weight = 0.9f },                          // 3 腰元（名を呼ぶ）
            new Kind { id = "yoroi", hp = 95, speed = 2.7f, r = 0.52f, reach = 3.3f, arc = 1.75f, wind = 0.95f, act = 0.24f, rest = 1.25f, dmg = 16, weight = 2.6f, tall = 2.1f, cool = 2.4f, cost = 2, worth = 1, guard = true, big = true },      // 4 空の鎧
            new Kind { id = "hi", hp = 5, speed = 5.2f, r = 0.30f, reach = 11, arc = 3, wind = 0.95f, rest = 0.8f, dmg = 7, weight = 0.6f, tall = 0.6f, cool = 3.6f, fly = 1.35f, keep = 6 },       // 5 火の玉
            new Kind { id = "cho", hp = 7, speed = 2.6f, r = 0.42f, reach = 1.9f, arc = 3.2f, wind = 1.15f, rest = 0.1f, dmg = 13, weight = 0.7f, tall = 0.9f, cool = 1.2f, fly = 1.05f },          // 6 提灯（はじける）
            new Kind { id = "tan", hp = 34, speed = 6.4f, r = 0.42f, reach = 9, arc = 0.35f, wind = 0.85f, act = 0.5f, rest = 1.4f, dmg = 12, weight = 1.2f, tall = 1.2f, cool = 2.8f, fly = 1.5f, cost = 2 },   // 7 反物の霊
            new Kind { id = "taisho", hp = 210, speed = 3.3f, r = 0.56f, reach = 3.6f, arc = 1.9f, wind = 0.9f, act = 0.26f, rest = 1.1f, dmg = 18, weight = 4.0f, tall = 2.3f, cool = 1.7f, cost = 2, worth = 1, guard = true, big = true, noflinch = true },   // 8 組頭（たおすと、組の霊がみな渡る）
        };
        public static int Find(string id) { for (int i = 0; i < All.Length; i++) if (All[i].id == id) return i; return 0; }
        /// <summary>台本の「kind 名 hp=13 speed=3.5 …」。書いた数に入れかえる</summary>
        public static void Set(string[] a) { var k = All[Find(a[0])]; for (int i = 1; i < a.Length; i++) { var q = a[i].Split('='); float v = float.Parse(q[1], System.Globalization.CultureInfo.InvariantCulture); switch (q[0]) { case "hp": k.hp = v; break; case "speed": k.speed = v; break; case "reach": k.reach = v; break; case "wind": k.wind = v; break; case "act": k.act = v; break; case "rest": k.rest = v; break; case "dmg": k.dmg = v; break; case "cool": k.cool = v; break; case "keep": k.keep = v; break; case "weight": k.weight = v; break; case "cost": k.cost = (int)v; break; } } }
    }

    /// <summary>千鶴の技。動きの名前 → あたりの並び（時刻は動きの ev.hit と同じ順）</summary>
    public sealed class Move
    {
        public enum S { Fan, Ring, Line, Burst, Slab }
        public struct Hit { public S s; public float r, half, w, ahead, side, time; public Blow b; public int cards; }
        /// <summary>台本の「move 技 dmg=1.2 r=1.1 …」。もとの数への倍（stop と shake は、そのままの数）</summary>
        public static void Set(string[] a) { var m = All[a[0]]; if (m.raw == null) m.raw = (Hit[])m.hits.Clone(); for (int i = 1; i < a.Length; i++) { var q = a[i].Split('='); float v = float.Parse(q[1], System.Globalization.CultureInfo.InvariantCulture); if (q[0] == "stop") { m.stop = v; continue; } if (q[0] == "shake") { m.shake = v; continue; } for (int j = 0; j < m.hits.Length; j++) { switch (q[0]) { case "dmg": m.hits[j].b.dmg = m.raw[j].b.dmg * v; break; case "push": m.hits[j].b.push = m.raw[j].b.push * v; break; case "lift": m.hits[j].b.lift = m.raw[j].b.lift * v; break; case "r": m.hits[j].r = m.raw[j].r * v; break; case "w": m.hits[j].w = m.raw[j].w * v; break; case "half": m.hits[j].half = m.raw[j].half * v; break; } } } }
        Hit[] raw; public Hit[] hits; public float lunge = 1, stop = 0.03f, shake = 0.12f; public bool heavy; public string snd = "swish";
        static Hit Fan(float r, float half, float dmg, float push, float lift, int cards, float side = 0, float time = 0.12f, bool heavy = false) { return new Hit { s = S.Fan, r = r, half = half * Mt.D2R, side = side * Mt.D2R, time = time, cards = cards, b = new Blow { dmg = dmg, push = push, lift = lift, stun = 0.42f, heavy = heavy } }; }
        static Hit Ring(float r, float dmg, float push, float lift, int cards, float time = 0.18f, bool heavy = false) { return new Hit { s = S.Ring, r = r, half = 3.2f, time = time, cards = cards, b = new Blow { dmg = dmg, push = push, lift = lift, stun = 0.5f, heavy = heavy } }; }
        static Hit Line(float r, float w, float dmg, float push, float lift, float time, bool heavy = false) { return new Hit { s = S.Line, r = r, w = w, time = time, cards = 1, b = new Blow { dmg = dmg, push = push, lift = lift, stun = 0.5f, heavy = heavy } }; }
        static Hit Burst(float ahead, float r, float dmg, float push, float lift) { return new Hit { s = S.Burst, ahead = ahead, r = r, half = 3.2f, time = 0.10f, cards = 8, b = new Blow { dmg = dmg, push = push, lift = lift, stun = 0.7f, heavy = true } }; }
        static Hit Slab(float ahead, float w, float dmg, float lift) { return new Hit { s = S.Slab, ahead = ahead, w = w, r = 1.5f, time = 0.16f, cards = 1, b = new Blow { dmg = dmg, push = 5, lift = lift, stun = 0.8f, heavy = true } }; }
        public static readonly Dictionary<string, Move> All = new Dictionary<string, Move>
        {
            { "n1", new Move { hits = new[] { Fan(4.4f, 58, 9, 3.4f, 0, 5, 6) } } },
            { "n2", new Move { hits = new[] { Fan(4.4f, 62, 9, 3.4f, 0, 5, -6) } } },
            { "n3", new Move { hits = new[] { Line(9.5f, 1.15f, 12, 5.5f, 1.5f, 0.20f) } } },
            { "n4", new Move { hits = new[] { Ring(3.7f, 7, 2.0f, 0, 9, 0.14f), Ring(4.3f, 9, 5.5f, 1.5f, 9, 0.16f) }, stop = 0.035f } },
            { "n5", new Move { hits = new[] { Fan(5.8f, 54, 18, 5.0f, 7.0f, 7, 0, 0.16f, true) }, stop = 0.07f, shake = 0.3f, heavy = true, snd = "sweep" } },
            { "c1", new Move { hits = new[] { Burst(1.9f, 2.9f, 28, 9.5f, 3.4f) }, stop = 0.09f, shake = 0.45f, heavy = true, snd = "burst" } },
            { "c2", new Move { hits = new[] { Fan(4.2f, 40, 15, 1.2f, 9.2f, 3, 0, 0.12f, true) }, stop = 0.06f, shake = 0.25f, heavy = true, snd = "rise" } },
            { "c3", new Move { hits = new[] { Fan(5.0f, 48, 8, 1.6f, 0, 4, 8), Fan(5.0f, 48, 8, 1.6f, 0, 4, -8), Fan(5.2f, 48, 8, 1.6f, 0, 4, 8), Fan(5.2f, 48, 8, 1.6f, 0, 4, -8), Fan(5.4f, 48, 8, 1.6f, 0, 4, 8), Fan(5.4f, 48, 8, 1.6f, 0, 4, -8), Fan(6.6f, 60, 20, 9, 4.0f, 9, 0, 0.16f, true) }, stop = 0.022f, shake = 0.12f, heavy = true, snd = "flurry" } },
            { "c4", new Move { hits = new[] { Ring(4.4f, 12, 1.0f, 0, 12, 0.16f, true), Ring(5.8f, 12, 1.6f, 0, 14, 0.20f, true), Ring(7.4f, 18, 8.0f, 5.0f, 18, 0.26f, true) }, stop = 0.045f, shake = 0.24f, heavy = true, snd = "moon" } },
            { "c5", new Move { hits = new[] { Fan(6.5f, 42, 11, 1.2f, 2.5f, 6, 6, 0.16f, true), Fan(7.6f, 42, 11, 1.2f, 2.5f, 6, -6, 0.18f, true), Fan(8.8f, 42, 11, 1.6f, 2.5f, 6, 5, 0.20f, true), Fan(10.0f, 46, 22, 9.0f, 6.5f, 10, 0, 0.24f, true) }, stop = 0.035f, shake = 0.2f, heavy = true, snd = "petal" } },
            { "c6", new Move { hits = new[] { Slab(2.2f, 3.6f, 30, 9.5f), Slab(4.6f, 3.9f, 30, 9.5f), Slab(7.0f, 4.2f, 30, 9.5f), Slab(9.4f, 4.5f, 30, 9.5f), Slab(11.8f, 4.8f, 34, 11f) }, stop = 0.05f, shake = 0.45f, heavy = true, snd = "slab" } },
        };
    }

    /// <summary>1 つの「なぎ払い」。札が広がるのに合わせて、近い霊から順にあたる</summary>
    public struct Sweep { public int id; public Move.S s; public V3 o; public float yaw, half, r, w, t, dur, was; public Blow b; public bool live; }

    /// <summary>飛ぶ物</summary>
    public sealed class Shot { public bool on, mine, swat; public int k, id; public V3 p, v; public float r, dmg, life, t, turn; }
}
