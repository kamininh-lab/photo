using System.Collections.Generic;
using UnityEngine;

namespace Ryugu
{
    /// <summary>自動の遊び手。行き先（Game.goal か、道の先）へ泳ぎ、のびきった所でかき、息が減ったら代わる。近くの貝・網・岩・輪も、人と同じ操作だけで取りにいく。最後まで行けるかの検査と、重さをはかるときに使う</summary>
    public sealed class Bot
    {
        readonly Game g; /// <summary>うまさ（1 = 上手、0 = へた：かくのが早すぎ、交代も遅い）</summary>
        public float skill = 1; /// <summary>寄り道をするか（貝・生き物）</summary>
        public bool aside = true; /// <summary>機亀へ先に入る人（0 紅, 1 蒼, −1 なりゆき）。両方の形を確かめるため</summary>
        public int want = -1;
        /// <summary>いま何をしているか（検査で読む）</summary>
        public string Doing { get; private set; } = "";
        float wait, think, on, still, jolt; int tired = -1; Vector3 was, joltTo, pathTo; object target; readonly HashSet<object> gaveUp = new HashSet<object>(); List<Vector3> path;
        public Bot(Game g) { this.g = g; was = g.duo.Pos; }

        public Controls Drive(float dt)
        {
            var c = new Controls { kind = 0 }; var d = g.duo; var p = d.Pos; int who = -1; bool act = false, stay = false; wait -= dt; think -= dt; jolt -= dt; var to = Pick(p, ref who, dt); var core = g.corePart >= 0;
            if (g.near == Stage.Near.Net) { if (d.Lead == 1) { act = stay = true; who = 1; } } else if (g.near == Stage.Near.NetWrong) who = 1; else if (g.near == Stage.Near.Rock) { act = true; who = 0; } else if (g.near == Stage.Near.RockWrong) who = 0; else if (core) { act = true; stay = d.Lead == 1; } if (want >= 0 && who < 0 && g.wreck.step == WreckPlay.Step.Open) who = want;
            // 用のある人の息が少ないときは、背中で休ませて、もう一人で待つ（人なら、そうする）
            if (who >= 0 && !act) { float n = d.pair.Of(who).Level; if (n < 0.22f) tired = who; else if (tired == who && n > 0.6f) tired = -1; if (tired == who && d.pair.Of(1 - who).Level > 0.2f) who = 1 - who; }
            var way = Way(p, to); var v = way - p; float far = (to - p).magnitude; if (v.sqrMagnitude < 1e-4f) v = g.rig.Aim; v.Normalize(); if (jolt > 0) v = (v * 0.4f + joltTo).normalized; if (Watch(g.show, g.goal, p, out var eye)) { stay = true; Doing = "watch"; } else eye = v;
            float yaw = Mathf.Atan2(eye.x, eye.z) * Mathf.Rad2Deg, pit = -Mathf.Asin(Mathf.Clamp(eye.y, -1, 1)) * Mathf.Rad2Deg, dy = Mathf.DeltaAngle(g.rig.yaw, yaw), dp = Mathf.Clamp(pit, -55, 55) - g.rig.pitch, m = (stay && g.show.HasValue ? 90 : 190) * dt; c.look = new Vector3(Mathf.Clamp(dy * 0.14f, -m, m), Mathf.Clamp(dp * 0.14f, -m, m), 0) * Mathf.Deg2Rad;
            if (!stay) { var a = g.rig.Aim; var r = g.rig.Right; float y = Vector3.Dot(v, a), x = Vector3.Dot(v, r), k = Mathf.Clamp01(far / 1.6f); c.stick = new Vector2(x, y) * Mathf.Max(k, 0.35f); float rest = v.y - (a * y + r * x).y; if (rest > 0.35f) c.hold |= 1 << (int)Key.Up; else if (rest < -0.35f) c.hold |= 1 << (int)Key.Down; }
            var s = d.stroke[d.Lead]; if (!stay && s.Since >= Mathf.Lerp(s.beat * 0.62f, s.beat, skill) && (far > 3.2f || g.tide.speed > 1)) c.hit |= 1 << (int)Key.Stroke;
            if (act) { c.hold |= 1 << (int)Key.Act; if (d.Lead == 0) c.hit |= 1 << (int)Key.Act; } var b = d.pair.Of(d.Lead); var o = d.pair.Of(d.Rider); bool swap = who >= 0 ? who != d.Lead : d.pair.Matching && skill > 0.5f || b.Level < Mathf.Lerp(0.12f, 0.42f, skill) && o.Level > b.Level + 0.1f; if (who >= 0 && who == d.Lead && b.Level < 0.14f && o.Level > 0.3f && !act) swap = true; if (swap && wait <= 0 && g.swapOn) { c.hit |= 1 << (int)Key.Swap; wait = g.tide.speed > 1 ? 0.35f : 0.9f; }
            // つかえたら、少しちがう向きへ
            if ((p - was).magnitude > 0.5f || stay) { was = p; still = 0; } else if ((still += dt) > 1.6f) { still = 0; jolt = 0.9f; joltTo = Random.onUnitSphere * 1.4f; path = null; think = 0; } return c;
        }

        /// <summary>着いて、見る物があるとき（行き先は無い）は、止まって目で追う。カメラは人のまうしろにあるので、少し右を見て、見る物を人の左に写す</summary>
        public static bool Watch(Vector3? show, Vector3? goal, Vector3 p, out Vector3 eye) { bool see = show.HasValue && !goal.HasValue; eye = Vector3.forward; if (see) { var v = show.Value - p; eye = Quaternion.Euler(0, Mathf.Atan(2.6f / Mathf.Max(1, v.magnitude)) * Mathf.Rad2Deg, 0) * v.normalized; } return see; }

        // ---------- 行き先 ----------
        Vector3 Pick(Vector3 p, ref int who, float dt)
        {
            var T = g.tide; if (T.speed > 1) { int n = T.rings.Next; Doing = "ring " + n; target = null; if (n >= T.rings.all.Length) return g.route.At(g.At + 8); var r = T.rings.all[n]; if ((r.pos - p).magnitude < 26) who = r.aoi ? 1 : 0; return r.pos + r.dir * 0.8f; }
            if (target != null && g.wreck.step >= WreckPlay.Step.Split && g.wreck.Inside(Spot(target)) != g.wreck.Inside(p)) { target = null; path = null; }
            if (target != null && (Done(target) || (on += dt) > (target is Stage.Wish ? 13 : 34))) { if (!Done(target)) gaveUp.Add(target); target = null; path = null; } if (target == null && aside && g.duo.rest != Duo.Rest.Parked) Find(p);
            if (target is Stage.Wish w) { Doing = "shell " + w.id; return w.p; } if (target is Stage.Net n1) { Doing = "net " + n1.tag; if ((n1.p - p).magnitude < 18) who = 1; return n1.p; } if (target is Stage.Rocks k) { Doing = "rocks " + k.tag; if ((k.p - p).magnitude < 10) who = 0; return k.p; }
            if (g.goal.HasValue) { Doing = "goal"; var q = g.goal.Value; foreach (var a in g.stage.nets) if (!a.untie.Done && (a.p - q).magnitude < 3 && (a.p - p).magnitude < 10) who = 1; foreach (var a in g.stage.rocks) if (!a.broken && (a.p - q).magnitude < 3 && (a.p - p).magnitude < 10) who = 0; return q; } Doing = "route"; return g.route.At(g.At + 6);
        }
        static Vector3 Spot(object o) { return o is Stage.Wish w ? w.p : o is Stage.Net n ? n.p : ((Stage.Rocks)o).p; }
        static bool Done(object o) { return o is Stage.Wish w ? w.got : o is Stage.Net n ? n.untie.Done : o is Stage.Rocks r && r.broken; }
        void Find(Vector3 p)
        {
            float best = 1e9f; object pick = null; float wide = g.goal.HasValue ? 6 : 12; void Try(object o, Vector3 q, float reach) { if (gaveUp.Contains(o) || Done(o)) return; float l = (q - p).magnitude; if (l > reach || l > best) return; float s = g.route.Nearest(q, g.At); if (s > g.limit - 2 || s < g.At - 12 || g.wreck.Inside(q) != g.wreck.Inside(p)) return; best = l; pick = o; }
            foreach (var w in g.stage.wishes) if (!w.hidden) Try(w, w.p, wide); foreach (var n in g.stage.nets) if (n.friend != null) Try(n, n.p, wide * 1.7f); foreach (var r in g.stage.rocks) if (r.friend != null) Try(r, r.p, wide * 1.7f); if (pick != null) { target = pick; on = 0; path = null; }
        }

        // ---------- まっすぐ行けないときの、まわり道 ----------
        Vector3 Way(Vector3 p, Vector3 to)
        {
            if (See(p, to)) { path = null; return to; } if (path != null && ((pathTo - to).magnitude > 2.5f || think <= 0 && path.Count > 0 && g.world.Sweep(p, path[0], 0.30f) < 0.98f)) path = null;    /* 交代して泳ぐ人の場所が変わると、前の道の始めが岩のむこうになる → しらべなおす */ if (path == null && think <= 0) { think = 1.4f; path = Detour.Find(g.world, p, to); pathTo = to; } if (path == null || path.Count == 0) return to;
            while (path.Count > 1 && ((path[0] - p).magnitude < 1.1f || See(p, path[1], 0))) path.RemoveAt(0); return path[0];
        }
        bool See(Vector3 a, Vector3 b, float stop = 1.5f) { var v = b - a; float l = v.magnitude; if (l <= stop + 0.1f) return true; return g.world.Sweep(a, a + v * ((l - stop) / l), 0.46f) > 0.995f; }
    }
}
