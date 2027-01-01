using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>芯が止まると、入口に板が 1 枚ずつ落ちてきて、外の光が細くなり、消える。そのようすが、画面でちゃんと見える</summary>
    public sealed class CaveinTests
    {
        static Level level; static Level L { get { return level ?? (level = new Level()); } }
        GameObject go; WreckPlay w; const float END = 9;
        [SetUp] public void Make() { Prop.toon = Shader.Find("Ryugu/Toon"); go = new GameObject("cavein"); w = new WreckPlay(new Stage(L, go.transform), L); }
        [TearDown] public void Kill() { Object.DestroyImmediate(go); }

        [Test] public void 板は_外から落ちてきて_1まいずつ入口にのる()
        {
            var up = w.body.fallen.up; float last = 0; for (int i = 0; i < Wreck.PLATES; i++)
            {
                float land = Wreck.Land(i); Assert.Greater(land, last + 0.05f); last = land; w.body.Fall(END); Vector3 rest = w.body.falling[i].position; w.body.Fall(land - 0.30f); var a = w.body.falling[i].position - rest; Assert.Greater(Vector3.Dot(a, up), 0.8f, i + " 枚目は、まだ外にある"); w.body.Fall(land + 0.02f); Assert.Less((w.body.falling[i].position - rest).magnitude, 0.25f, i + " 枚目は、もうのっている");
            }
        }
        [Test] public void 落ちおわった板は_つみかさなった形と_ぴったり同じ()
        {
            w.body.Fall(END); Assert.IsTrue(w.body.fallen.gameObject.activeSelf); var all = new HashSet<Vector3Int>(); Vector3Int Key(Vector3 p) { return Vector3Int.RoundToInt(p * 200); } foreach (var p in w.body.fallen.GetComponent<MeshFilter>().sharedMesh.vertices) { var k = Key(p); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) all.Add(k + new Vector3Int(x, y, z)); }
            for (int i = 0; i < Wreck.PLATES; i++) { var f = w.body.falling[i]; Assert.IsFalse(f.gameObject.activeSelf, "2 重にはえがかない"); foreach (var p in f.GetComponent<MeshFilter>().sharedMesh.vertices) Assert.IsTrue(all.Contains(Key(w.body.fallen.InverseTransformPoint(f.TransformPoint(p)))), i + " 枚目"); }
        }
        [Test] public void 光は_板がのるたびに細くなり_さいごは消える()
        {
            Assert.AreEqual(1, Wreck.Gap(0), 1e-4f); Assert.Greater(Wreck.Gap(Wreck.Land(0) - 0.2f), 0.95f); float was = 1; for (float t = 0; t < 4; t += 0.02f) { float g = Wreck.Gap(t); Assert.LessOrEqual(g, was + 1e-5f); was = g; } for (int i = 1; i < Wreck.PLATES; i++) Assert.Less(Wreck.Gap(Wreck.Land(i)), Wreck.Gap(Wreck.Land(i - 1)) - 0.03f, i + " 枚目"); Assert.AreEqual(0, Wreck.Gap(Wreck.Land(Wreck.PLATES - 1) + 0.05f), 1e-4f);
        }

        /// <summary>画面の中の場所（横 −1〜1, たて −1〜1）。16:9</summary>
        static Vector2 On(View v, Vector3 p) { var q = Quaternion.Inverse(Quaternion.LookRotation(v.at - v.eye)) * (p - v.eye); float k = q.z * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad); Assert.Greater(q.z, 0.2f, "うしろにある"); return new Vector2(q.x / k * 9 / 16, q.y / k); }
        [Test] public void とじていく入口は_画面の中にあり_人のせなかで隠れない()
        {
            for (float t = 0; t < 2.2f; t += 0.2f)
            {
                var v = Director.Shut(w, t); Vector2 hole = On(v, w.Front), who = On(v, w.Witness); Assert.Less(Mathf.Abs(hole.x), 0.45f, "" + hole); Assert.Less(Mathf.Abs(hole.y), 0.62f, "" + hole); Assert.Greater(Mathf.Abs(hole.x - who.x), 0.22f, "人 " + who + "　穴 " + hole); Assert.Less(Mathf.Abs(who.x), 0.72f, "" + who);
                Assert.Greater(L.world.Dist(v.eye), 0.5f); var p = v.eye; var vel = Vector3.zero; w.Block(ref p, 0.3f, ref vel); Assert.AreEqual(v.eye, p, "カメラが、芯にめりこむ"); Assert.Greater((v.eye - w.Witness).magnitude, 2.0f);
            }
        }
        [Test] public void とじこめられた人は_顔から見せて_ひいていく()
        {
            float was = 0; for (float t = 0; t < 3.4f; t += 0.2f)
            {
                var v = Director.Alone(w.Cell, w.CellFace, t); var face = On(v, w.Cell + Vector3.up * 0.62f); Assert.Less(Mathf.Abs(face.x), 0.4f); Assert.Less(Mathf.Abs(face.y), 0.75f); float far = (v.eye - w.Cell).magnitude; Assert.GreaterOrEqual(far, was - 1e-3f); was = far; Assert.Greater(L.world.Dist(v.eye), 0.3f);
            }
            Assert.Less((Director.Alone(w.Cell, w.CellFace, 0).eye - w.Cell).magnitude, 2.2f); Assert.Greater(was, 2.9f);
        }

        [Test] public void とじこめられた人は_平気な顔にもどらない([Values("kurenai", "aoi")] string who)
        {
            var f = new HeroFile(UnityEditor.AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/" + who + ".bytes").bytes); foreach (var (id, from, len) in Director.ALONE)
            {
                var m = f.motions[id]; Assert.LessOrEqual(from + len, m.dur); for (float t = from; t <= from + len; t += 0.04f) { string n = m.face[0]; for (int i = 0; i < m.face.Length; i++) if (m.faceTime[i] <= t) n = m.face[i]; Assert.Contains(n, new[] { "startle", "tight", "trouble" }, id + " の " + t.ToString("0.00") + " 秒"); }
            }
        }
    }
}
