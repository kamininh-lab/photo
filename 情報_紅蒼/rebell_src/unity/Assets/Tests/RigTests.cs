using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>
    /// 追いかけるカメラ。せまい横穴や、天井のすぐ下でも、岩の中へ入らず、泳いでいる人を見せつづけるか。
    /// 本物の海と、本物の泳ぎ（Swim）で、1 秒 30 コマずつ動かして数える
    /// </summary>
    public sealed class RigTests
    {
        const float DT = 1f / 30, BODY = 0.42f; static Level level; static Level L { get { return level ?? (level = new Level()); } }
        GameObject go; Rig rig; Swim swim; World w; Vector3 was, wasBody; int frames, inside, hidden, faded, run, longest, jumps; float jump; string where;
        [SetUp] public void Make() { go = new GameObject("eye"); go.AddComponent<Camera>().aspect = 16f / 9; frames = inside = hidden = faded = run = longest = jumps = 0; jump = 0; where = ""; }
        [TearDown] public void Kill() { Object.DestroyImmediate(go); }

        void Dive(World world, Vector3 p, Vector3 d) { w = world; rig = new Rig(go.GetComponent<Camera>()) { world = world }; swim = new Swim(true) { pos = p, dir = d.normalized }; var a = Angles(d); rig.yaw = a.x; rig.pitch = Mathf.Clamp(a.y, -30, 40); rig.Snap(); run = 0; for (int i = 0; i < 20; i++) Move(Vector3.zero); was = go.transform.position; wasBody = swim.pos; }
        static Vector2 Angles(Vector3 d) { d.Normalize(); return new Vector2(Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg, -Mathf.Asin(Mathf.Clamp(d.y, -1, 1)) * Mathf.Rad2Deg); }
        /// <summary>カメラを、d のほうへ、1 秒に 110 度までまわす</summary>
        void Turn(Vector3 d) { var a = Angles(d); rig.yaw += Mathf.Clamp(Mathf.DeltaAngle(rig.yaw, a.x), -110 * DT, 110 * DT); rig.pitch = Mathf.Clamp(rig.pitch + Mathf.Clamp(a.y - rig.pitch, -80 * DT, 80 * DT), -62, 74); }
        void Move(Vector3 wish) { swim.Step(DT, Vector3.ClampMagnitude(wish, 1), Vector3.zero); w.Push(ref swim.pos, BODY, ref swim.vel); rig.Follow(swim.pos, swim.vel, DT, Head, Foot); }
        Vector3 Head { get { return swim.pos + swim.dir * 0.62f; } } Vector3 Foot { get { return swim.pos - swim.dir * 0.90f; } }
        /// <summary>1 コマ動かして、絵がこわれていないかを数える</summary>
        void Tick(Vector3 wish)
        {
            Move(wish); frames++; var e = go.transform.position; if (w.Dist(e) < 0.12f) { inside++; Note("岩の中"); } if (w.Sweep(swim.pos, e, 0.02f) < 0.97f) { hidden++; Note("岩のかげ"); }
            if (Veil.Of(e, Head, Foot, 0.55f, 1.1f) > 0.6f && Room()) { faded++; run++; if (run > longest) longest = run; if (run == 7) Note("近すぎる"); if (run == 7 || run == 15) Note("   カメラ(" + (e - swim.pos).x.ToString("F1") + ", " + (e - swim.pos).y.ToString("F1") + ", " + (e - swim.pos).z.ToString("F1") + ") 岩まで 人 " + w.Dist(swim.pos).ToString("F2") + " 目 " + w.Dist(e).ToString("F2") + " " + Free()); } else run = 0;
            float j = ((e - swim.pos) - (was - wasBody)).magnitude; if (j > 0.6f) jumps++; jump = Mathf.Max(jump, j); was = e; wasBody = swim.pos;
        }
        /// <summary>うしろの半分（左右 95 度まで）に、カメラを置けるほど（1.8 m）あいた所があるか。岩のくぼみにはまって、外を向いているときは、ない（そのときは、人をすかして、行き先を見せる）</summary>
        bool Room() { foreach (int e in new[] { 5, 30, 60 }) for (int a = -95; a <= 95; a += 19) if (w.Sweep(swim.pos, swim.pos + Quaternion.Euler(-e, rig.yaw + 180 + a, 0) * Vector3.forward * 2, 0.3f) > 0.9f) return true; return false; }
        /// <summary>まわりが、どちらへどれだけあいているか（高さ 5・35・65 度で、北から時計まわりに 8 方向）</summary>
        string Free() { string t = ""; foreach (int e in new[] { 5, 35, 65 }) { t += " [" + e + "]"; for (int a = 0; a < 360; a += 45) { var d = Quaternion.Euler(-e, a, 0) * Vector3.forward; t += " " + (w.Sweep(swim.pos, swim.pos + d * 3, 0.3f) * 3).ToString("F1"); } } return t; }
        void Note(string s) { if (where.Length < 1600) where += "\n" + s + " " + frames + " 人(" + swim.pos.x.ToString("F1") + ", " + swim.pos.y.ToString("F1") + ", " + swim.pos.z.ToString("F1") + ") 向き " + rig.yaw.ToString("F0") + "/" + rig.pitch.ToString("F0") + " 道 " + L.route.Nearest(swim.pos).ToString("F0"); }
        /// <summary>道すじ way にそって泳ぐ（行き先のほうを向きながら）</summary>
        void Swimming(params Vector3[] way) { foreach (var q in way) for (int i = 0; i < 30 * 14 && (q - swim.pos).magnitude > 0.8f; i++) { var d = (q - swim.pos).normalized; Turn(d); if (i % 24 == 0) swim.Push(1.6f); Tick(d); } }
        void Good(string what, float fadedMost = 0.004f)
        {
            string s = what + "：" + frames + " コマ　岩の中 " + inside + "　岩のかげ " + hidden + "　近すぎ " + faded + "（いちばん長い " + longest + " コマ）　とび " + jumps + " 回（いちばん大きい " + jump.ToString("F2") + " m）" + where; TestContext.WriteLine(s);
            Assert.AreEqual(0, inside, s); Assert.AreEqual(0, hidden, s); Assert.LessOrEqual(longest, 6, s); Assert.LessOrEqual(faded, frames * fadedMost, s);
        }

        [Test] public void ひろい海では_まうしろの少し上から見る()
        {
            var sea = new World { ground = (x, z) => -90, rough = 0 }; Dive(sea, new Vector3(0, -30, 0), Vector3.forward); for (int i = 0; i < 40; i++) Tick(Vector3.zero); var e = go.transform.position - swim.pos; Assert.AreEqual(0, e.x, 0.03f); Assert.AreEqual(1.08f, e.y, 0.05f); Assert.AreEqual(-2.64f, e.z, 0.08f); Good("ひろい海", 0);
        }
        [Test] public void わきの洞窟へ入って出るまで_人が見えつづける()
        {
            var l = L; var d = l.route.Dir(l.caveAt); var r = Vector3.Cross(Vector3.up, d).normalized; var up = Vector3.up; Vector3 m = l.caveMouth, room = l.caveRoom, mid = l.route.At(l.caveAt); foreach (var from in new[] { m - r * 1.6f + up * 1.7f - d * 2.2f, m - r * 1.4f - d * 3.2f, m - r * 1.5f + d * 3.0f + up * 0.6f, m - r * 2.0f - up * 1.0f, mid - d * 4 })
            {
                var p = from; var z = Vector3.zero; l.world.Push(ref p, 0.8f, ref z); Dive(l.world, mid - d * 3, r); Swimming(p, m, m + r * 5.5f - up * 1.6f + d * 1.2f, room, room - r * 2, m + r * 5.5f - up * 1.6f + d * 1.2f, m, mid + d * 5);
            }
            Good("洞窟", 0.01f);
        }
        [Test] public void 天井や岩かべに押しつけられても_人が見える()
        {
            var l = L; float a = 0; foreach (float s in new[] { 144f, 149, 153, 170, 186, 214, 232, 330 }) for (int k = 0; k < 4; k++) { a += 97; var o = l.route.At(s); var h = Quaternion.Euler(0, a, 0) * Vector3.forward; Dive(l.world, o, h); var goal = (h + Vector3.up * (k == 0 ? 1.1f : k == 1 ? 0.45f : k == 2 ? 0 : -0.5f)).normalized; for (int i = 0; i < 150; i++) { Turn(goal); if (i % 24 == 0) swim.Push(1.4f); Tick(goal); } for (int i = 0; i < 60; i++) Tick(Vector3.zero); }
            Good("押しつけ", 0.02f);
        }
        [Test] public void でたらめに泳いでも_岩にもぐらず_人を消さない()
        {
            var r = new System.Random(5); float R(float a, float b) { return a + (float)r.NextDouble() * (b - a); } var l = L; foreach (float s in new[] { 20f, 146, 152, 176, 212, 214, 236, 262 }) { Dive(l.world, l.route.At(s), l.route.Dir(s)); Vector2 stick = Vector2.up, look = Vector2.zero; float turn = 0; for (int i = 0; i < 30 * 22; i++) { if ((turn -= DT) <= 0) { turn = R(0.6f, 3.2f); float q = R(0, 6.283f); stick = r.NextDouble() < 0.75 ? new Vector2(R(-0.4f, 0.4f), 1) : new Vector2(Mathf.Cos(q), Mathf.Sin(q)); look = r.NextDouble() < 0.5 ? new Vector2(R(-80, 80), R(-34, 34)) : Vector2.zero; } rig.yaw += (look.x + stick.x * 62) * DT; rig.pitch = Mathf.Clamp(rig.pitch + look.y * DT, -62, 74); if (r.NextDouble() < 0.04) swim.Push(1.8f); Tick(rig.Aim * stick.y + rig.Right * stick.x); } }
            Good("でたらめ", 0.004f);
        }
    }
}
