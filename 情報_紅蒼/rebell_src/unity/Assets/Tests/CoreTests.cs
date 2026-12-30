using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>機亀の芯（回りつづける太い筒）。泳いで近づいても体がめりこまず、その手前から、紅も蒼も止められる</summary>
    public sealed class CoreTests
    {
        static Level level; static Level L { get { return level ?? (level = new Level()); } }
        GameObject go; WreckPlay w;
        [SetUp] public void Make() { Prop.toon = Shader.Find("Ryugu/Toon"); go = new GameObject("core"); w = new WreckPlay(new Stage(L, go.transform), L); }
        [TearDown] public void Kill() { Object.DestroyImmediate(go); }
        /// <summary>芯の、いちばん太い所と、まん中の玉（形は Wreck.Core と同じ）から、どれだけはなれているか</summary>
        float Gap(Vector3 p) { var q = w.body.root.InverseTransformPoint(p) - new Vector3(1, 2.7f, 0); float side = new Vector2(q.x, q.y).magnitude - 1.92f, front = 4.3f - q.z, back = q.z - 6.2f, along = Mathf.Max(front, back); return side > 0 && along > 0 ? new Vector2(side, along).magnitude : Mathf.Max(side, along); }
        Vector3 Swim(Vector3 from, Vector3 d) { var p = from; Vector3 v; for (int i = 0; i < 90; i++) { v = d * 3.2f; p += v / 30; w.Block(ref p, 0.42f, ref v); } return p; }

        [Test] public void 芯へ泳ぎこんでも_めりこまない()
        {
            foreach (var from in new[] { new Vector3(1, 2.7f, -1), new Vector3(0.2f, 3.6f, 0), new Vector3(2.4f, 2.0f, 0), new Vector3(-2.5f, 2.7f, 5.4f), new Vector3(1.4f, 5.6f, 5.4f) })
            {
                var a = w.body.World(from); foreach (var to in new[] { w.Core, w.body.World(new Vector3(1.6f, 3.1f, 5.4f)) }) { float worst = 9; var p = a; for (int i = 0; i < 90; i++) { var v = (to - p).normalized * 3.2f; p += v / 30; w.Block(ref p, 0.42f, ref v); worst = Mathf.Min(worst, Gap(p)); } Assert.Greater(worst, 0.4f, from + " から"); }
            }
        }
        [Test] public void 芯のすぐ手前から_紅の体当たりも_蒼の手もとどく()
        {
            var p = Swim(w.body.World(new Vector3(1, 2.7f, -1)), Vector3.forward); Assert.Less((p - w.Core).magnitude, 2.0f); w.Tick(0.03f, 1, p); typeof(WreckPlay).GetProperty("step").SetValue(w, WreckPlay.Step.Inside); float a = 0; for (int i = 0; i < 20; i++) a = w.Stop(0.05f, p, 1, true, false); Assert.Greater(a, 0.4f); Assert.AreEqual(1, w.Stop(0.05f, p, 0, false, true), 1e-3f);
        }
        [Test] public void はなれた所では_なにもしない() { var p = w.body.World(new Vector3(-4, 3, -2)); var q = p; var v = Vector3.forward; w.Block(ref p, 0.42f, ref v); Assert.AreEqual(q, p); Assert.AreEqual(Vector3.forward, v); }
    }
}
