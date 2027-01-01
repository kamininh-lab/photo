using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>地図の仕掛け：空気のたまり・わきの洞窟・沈んだ機亀・竜宮の門が、思ったとおりに通れて、思ったとおりにふさがっているか</summary>
    public sealed class LevelTests
    {
        const float BODY = 0.42f, TURTLE = 1.35f; Level L;
        [SetUp] public void Make() { L = new Level(); }
        // 洞窟の奥で助けた生き物は、せまい通路へついて来ない。奥の部屋の中を、岩に当たらずに回る
        [Test] public void 洞窟で待つ輪は_岩に当たらない() { for (int id = 0; id < 8; id++) for (float t = 0; t < 60; t += 0.7f) Assert.That(L.world.Dist(Crowd.Den(L.caveRoom, id, t)), Is.GreaterThan(0.75f), id + " at " + t); }

        /// <summary>a から、半径 r の玉が泳いで行ける所を、0.7 m のますで調べる。want に着けたら true</summary>
        bool Reach(Vector3 a, Vector3 want, float r, Vector3 lo, Vector3 hi)
        {
            const float G = 0.7f; int X = (int)((hi.x - lo.x) / G) + 1, Y = (int)((hi.y - lo.y) / G) + 1, Z = (int)((hi.z - lo.z) / G) + 1; var seen = new bool[X * Y * Z]; var q = new Queue<Vector3Int>(); Vector3Int C(Vector3 p) { return new Vector3Int(Mathf.RoundToInt((p.x - lo.x) / G), Mathf.RoundToInt((p.y - lo.y) / G), Mathf.RoundToInt((p.z - lo.z) / G)); }
            var s = C(a); var g = C(want); q.Enqueue(s); seen[s.x + X * (s.y + Y * s.z)] = true; while (q.Count > 0)
            {
                var c = q.Dequeue(); if ((c - g).sqrMagnitude <= 4) return true; for (int i = 0; i < 6; i++) { var d = c + (i == 0 ? Vector3Int.right : i == 1 ? Vector3Int.left : i == 2 ? Vector3Int.up : i == 3 ? Vector3Int.down : i == 4 ? new Vector3Int(0, 0, 1) : new Vector3Int(0, 0, -1)); if (d.x < 0 || d.y < 0 || d.z < 0 || d.x >= X || d.y >= Y || d.z >= Z) continue; int k = d.x + X * (d.y + Y * d.z); if (seen[k]) continue; seen[k] = true; var p = lo + new Vector3(d.x, d.y, d.z) * G; if (p.y < -0.4f && L.world.Dist(p) > r) q.Enqueue(d); }
            }
            return false;
        }
        static Vector3 V(float x, float y, float z) { return new Vector3(x, y, z); }

        [Test] public void Air_pockets_have_a_ceiling_and_can_be_reached()
        {
            Assert.AreEqual(3, L.pockets.Count); foreach (var a in L.pockets) { Assert.Greater(L.world.Dist(a.p - Vector3.up * 0.6f), 1.2f, "room under the air at " + a.s); bool roof = false; for (float y = 0.5f; y < 6; y += 0.25f) if (L.world.Dist(a.p + Vector3.up * y) < 0) roof = true; Assert.IsTrue(roof, "roof at " + a.s); var o = L.route.At(a.s); Assert.IsTrue(Reach(o, a.p - Vector3.up * 0.7f, BODY, o - V(14, 10, 14), o + V(14, 14, 14)), "way up at " + a.s); }
        }
        [Test] public void The_side_cave_lets_a_swimmer_in_but_not_the_turtle()
        {
            var o = L.route.At(L.caveAt); Vector3 lo = Vector3.Min(o, L.caveRoom) - V(8, 8, 8), hi = Vector3.Max(o, L.caveRoom) + V(8, 8, 8); Assert.Greater(L.world.Dist(L.caveRoom), 2.2f, "the room is wide"); Assert.IsTrue(Reach(o, L.caveRoom, BODY, lo, hi), "a swimmer gets in"); Assert.IsFalse(Reach(o, L.caveRoom, TURTLE, lo, hi), "the turtle does not");
        }
        [Test] public void The_wreck_plugs_the_way_until_it_is_opened()
        {
            var w = L.wreckAt; Vector3 lo = w + V(-26, -3, -26), hi = w + V(26, 18, 34); var from = w + V(0, 5, -20); var core = w + V(1, 2.7f, 3.2f); var tunnel = L.route.At(L.route.Nearest(V(0, -40, 350))); int front = Door(Wreck.FRONT, 1.9f), top = Door(Wreck.TOP, 1.75f), rear = Door(Wreck.REAR, 2.3f);
            Assert.Greater(L.world.Dist(core), 1.2f, "hollow inside"); Assert.IsFalse(Reach(from, core, BODY, lo, hi), "closed at first"); Assert.IsFalse(Reach(from, tunnel, BODY, lo, hi), "no way round");
            L.world.Open(front, true); Assert.IsTrue(Reach(from, core, BODY, lo, hi), "in by the front"); Assert.IsFalse(Reach(from, tunnel, BODY, lo, hi), "not yet through"); L.world.Open(front, false); L.world.Open(top, true); Assert.IsTrue(Reach(from, core, BODY, lo, hi), "in by the top"); L.world.Open(rear, true); Assert.IsTrue(Reach(core, tunnel, BODY, lo, hi), "out by the rear");
        }
        int Door(Vector2 q, float r) { Vector3 c = L.wreckAt + Wreck.On(q), u = Wreck.Up(q); return L.world.Hatch(c - u * 1.6f, c + u * 1.6f, r, false); }
        [Test] public void The_palace_gate_can_be_passed_and_the_hall_is_wide()
        {
            Assert.Greater(L.world.Dist(L.hall + Vector3.up * 6), 5, "hall"); Vector3 lo = L.hall + V(-24, -4, -24), hi = L.hall + V(24, 26, 34); Assert.IsTrue(Reach(L.hall + Vector3.up * 5, L.gate + V(0, 3.5f, 10), TURTLE, lo, hi), "through the gate"); bool roof = false; for (float y = 6; y < 24; y += 0.4f) if (L.world.Dist(L.gate + Vector3.up * y) < 0) roof = true; Assert.IsTrue(roof, "a roof above");
        }
        /// <summary>泳ぐ人が、道の上のいちばん近い所から、そこへ着けるか</summary>
        bool FromRoute(Vector3 p, float near = 0.42f) { float s = L.route.Nearest(p); var o = L.route.At(s); Vector3 lo = Vector3.Min(o, p) - V(9, 9, 9), hi = Vector3.Max(o, p) + V(9, 9, 9); return Reach(o, p, near, lo, hi); }
        [Test] public void Every_shell_can_be_picked_up()
        {
            var a = new Layout(L); Assert.AreEqual(23, a.shells.Count); var seen = new HashSet<int>(); Door(Wreck.FRONT, 1.9f); L.world.Open(L.world.prims.Count - 1, true); foreach (var q in a.shells) { Assert.IsTrue(seen.Add(q.id)); Assert.Greater(q.id, 0); Assert.Less(q.id, 24); Assert.Greater(L.world.Dist(q.p), 0.3f, "shell " + q.id + " is not in the rock"); if (q.id == 15 || q.id == 16) Assert.IsTrue(Reach(L.wreckAt + V(0, 5, -20), q.p, BODY, L.wreckAt - V(24, 3, 24), L.wreckAt + V(24, 16, 16)), "shell " + q.id); else if (q.id != 13 && q.id != 14) Assert.IsTrue(FromRoute(q.p), "shell " + q.id); }
        }
        [Test] public void Shells_are_not_too_close_to_each_other() { var a = new Layout(L).shells; for (int i = 0; i < a.Count; i++) for (int j = 0; j < i; j++) Assert.Greater((a[i].p - a[j].p).magnitude, 2.4f, a[i].id + " and " + a[j].id); }
        [Test] public void Every_friend_can_be_reached_and_has_room() { var a = new Layout(L); Assert.AreEqual(8, a.traps.Count); foreach (var t in a.traps) { Assert.Greater(L.world.Dist(t.p), 0.7f, "room for " + t.id); if (t.id < 5 || t.id == 7) Assert.IsTrue(FromRoute(t.p), "friend " + t.id); } Assert.Greater(L.world.Dist(a.guide), 1.2f, "room for the guide"); Assert.IsTrue(FromRoute(a.guide)); }
        /// <summary>大潮を流してみる。pull = かく間かく（秒。0 = かかない）。返すのは、輪ごとの「くぐった時刻 − 曲の中での時刻」</summary>
        List<float> Ride(TidePlay t, float pull, out float lowest)
        {
            var late = new List<float>(); lowest = 9; float s = t.From - 10, dt = 1 / 30f, time = 0, wait = pull; var b = new Swim(true); b.pos = L.route.At(s); t.Begin(); while (t.rings.Next < t.Count && time < 120)
            {
                var o = t.rings.all[t.rings.Next]; var a = b.pos; var water = t.Water(b.pos, s); wait -= dt; if (pull > 0 && wait <= 0) { wait = pull; b.Push(4.6f); } var aim = o.pos + o.dir * 1.5f - b.pos; aim -= o.dir * Mathf.Max(0, Vector3.Dot(aim, o.dir) - 3); b.Step(dt, aim.normalized, water); L.world.Push(ref b.pos, BODY, ref b.vel); s = L.route.Nearest(b.pos, s); lowest = Mathf.Min(lowest, L.world.Dist(b.pos)); time += dt; t.Carry(dt, s, Vector3.Dot(b.vel - water, L.route.Dir(s)));
                int n = t.rings.Next; var r = t.rings.Move(a, b.pos, o.aoi ? 1 : 0); if (r != Pass.None) { Assert.AreEqual(Pass.Good, r, "ring " + n); late.Add(time - TidePlay.TimeOf(n)); }
            }
            return late;
        }
        [Test] public void The_rings_follow_the_tune()
        {
            Assert.AreEqual(46, TidePlay.TUNE.Length, "22 notes, then 24"); for (int i = 1; i < 46; i++) Assert.Greater(TidePlay.TUNE[i], TidePlay.TUNE[i - 1]); Assert.AreEqual(12 * TidePlay.E8, TidePlay.TimeOf(0), 1e-4f, "two bars of waiting"); Assert.AreEqual(2 * TidePlay.E8, TidePlay.TimeOf(23) - TidePlay.TimeOf(22), 1e-4f, "one beat of the slow tune");
            var t = new TidePlay(L.route, L.world); Assert.AreEqual(46, t.Count); foreach (var r in t.rings.all) Assert.Greater(L.world.Dist(r.pos), Rings.R * 0.8f, "ring at " + r.pos.z); int red = 0; foreach (var r in t.rings.all) if (!r.aoi) red++; Assert.AreEqual(23, red, 3);
        }
        [Test] public void Drifting_with_the_tide_reaches_every_ring_on_the_beat()
        {
            var late = Ride(new TidePlay(L.route, L.world), 0, out float low); Assert.AreEqual(46, late.Count); for (int i = 0; i < 46; i++) Assert.AreEqual(0, late[i], 0.12f, "ring " + i); Assert.Greater(low, 0.3f, "never scrapes the rock");
        }
        [Test] public void Swimming_hard_does_not_spoil_the_beat() { var late = Ride(new TidePlay(L.route, L.world), 0.9f, out float low); Assert.AreEqual(46, late.Count); for (int i = 0; i < 46; i++) Assert.AreEqual(0, late[i], 0.30f, "ring " + i); }
        [Test] public void The_next_ring_is_never_too_far_to_the_side()
        {
            var t = new TidePlay(L.route, L.world); for (int i = 1; i < t.Count; i++) { Ring a = t.rings.all[i - 1], b = t.rings.all[i]; float gap = TidePlay.TimeOf(i) - TidePlay.TimeOf(i - 1), s = t.At(i); Vector3 Off(Ring r, float q) { return r.pos - L.route.At(q); } float side = (Off(b, s) - Off(a, t.At(i - 1))).magnitude; Assert.LessOrEqual(side, 1.0f + 1.5f * gap, "ring " + i); if (a.aoi != b.aoi) Assert.GreaterOrEqual(gap, 0.70f, "time to swap before ring " + i); }
            int quick = 0; for (int i = 1; i < 22; i++) if (t.rings.all[i].aoi != t.rings.all[i - 1].aoi && TidePlay.TimeOf(i) - TidePlay.TimeOf(i - 1) < 1.4f) quick++; Assert.AreEqual(0, quick, "the first verse leaves time to swap");
        }
        [Test] public void The_shells_of_the_tide_wait_where_the_tune_rests()
        {
            var t = new TidePlay(L.route, L.world); int n = 0; foreach (var q in new Layout(L).shells)
            {
                if (q.id < 17 || q.id > 21) continue; n++; float s = L.route.Nearest(q.p), near = 1e9f, side = 1e9f; for (int i = 0; i < t.Count; i++) { near = Mathf.Min(near, Mathf.Abs(t.At(i) - s)); if (i > 0 && t.At(i - 1) < s && t.At(i) > s) { Vector3 a = t.rings.all[i - 1].pos, d = t.rings.all[i].pos - a; side = i == TidePlay.FIRST ? (q.p - L.route.At(s)).magnitude : Vector3.Cross(q.p - a, d.normalized).magnitude; Assert.Greater(TidePlay.TimeOf(i) - TidePlay.TimeOf(i - 1), 2.0f, "time to fetch shell " + q.id); } }
                Assert.Greater(near, 6, "shell " + q.id + " is not next to a ring"); Assert.That(side, Is.InRange(1.8f, 3.2f), "shell " + q.id + " is a small step aside");
            }
            Assert.AreEqual(5, n);
        }
        [Test] public void The_song_can_set_the_clock_of_the_tide_right()
        {
            var t = new TidePlay(L.route, L.world); t.Begin(); for (int i = 0; i < 90; i++) t.Carry(1 / 30f, t.Where(t.Clock), 0); float was = t.Clock; t.Sync(was + 0.4f); float most = 0; for (int i = 0; i < 150; i++) { float a = t.Clock; t.Carry(1 / 30f, t.Where(t.Clock), 0); most = Mathf.Max(most, t.Clock - a); Assert.GreaterOrEqual(t.Clock, a, "never runs back"); }
            Assert.AreEqual(was + 5.4f, t.Clock, 0.02f); Assert.Less(most, 0.045f, "no jump"); was = t.Clock; t.Sync(was - 0.3f); for (int i = 0; i < 150; i++) { float a = t.Clock; t.Carry(1 / 30f, t.Where(t.Clock), 0); Assert.GreaterOrEqual(t.Clock, a); } Assert.AreEqual(was + 4.7f, t.Clock, 0.02f);
        }
        [Test] public void The_ride_ends_before_the_palace() { var t = new TidePlay(L.route, L.world); Assert.Less(t.At(45), t.To - 8); Assert.Greater(t.At(45), t.To - 40); Assert.Greater(t.To - t.From, 560, "a ride long enough to remember"); }
        [Test] public void Beyond_the_gate_the_ground_falls_away() { Assert.Less(L.GroundAt(L.gate.x, L.gate.z + 60), L.gate.y - 20); }
    }
}
