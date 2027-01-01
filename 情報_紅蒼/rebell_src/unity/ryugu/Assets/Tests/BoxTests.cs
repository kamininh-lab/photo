using System.Linq;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>カメの運んでくる箱。とじたふたは胴の上にのり、あけると、二人の向かい側のちょうつがいを軸に立ち上がる（光は二人の顔へ。前から写すカメラには、ふたの影絵になる）。箱の中の向きでは、手前（二人のいる側）が +z</summary>
    public sealed class BoxTests
    {
        static Vector3[] body, lid;
        [OneTimeSetUp] public void Make() { body = Shapes.BoxBody.vertices; lid = Shapes.BoxLid.vertices; }
        static Vector3[] Lid(float open) { Palace.LidAt(open, out var p, out var q); return lid.Select(v => p + q * v).ToArray(); }

        [Test] public void とじたふたは_胴の上に_のっている()
        {
            var l = Lid(0); Assert.AreEqual(body.Max(v => v.y), l.Min(v => v.y), 0.02f, "すきまも、うまりもしない"); Assert.LessOrEqual(l.Min(v => v.x), body.Min(v => v.x) + 0.001f); Assert.GreaterOrEqual(l.Max(v => v.x), body.Max(v => v.x) - 0.001f); Assert.LessOrEqual(l.Min(v => v.z), body.Min(v => v.z) + 0.001f); Assert.GreaterOrEqual(l.Max(v => v.z), body.Max(v => v.z) - 0.001f);
        }
        [Test] public void あけるあいだ_ちょうつがいは_胴のふちから_はなれない()
        {
            Palace.LidAt(0, out var p0, out var q0); var at = new Vector3(0, body.Max(v => v.y), body.Min(v => v.z)); var own = Quaternion.Inverse(q0) * (at - p0); for (float t = 0; t <= 1.001f; t += 0.05f) { Palace.LidAt(t, out var p, out var q); Assert.Less((p + q * own - at).magnitude, 0.015f, t.ToString("0.00")); }
        }
        [Test] public void あけるあいだ_ふたは_胴にめりこまない()
        {
            var a = new Vector3(body.Min(v => v.x), body.Min(v => v.y), body.Min(v => v.z)); var b = new Vector3(body.Max(v => v.x), body.Max(v => v.y), body.Max(v => v.z)); const float D = 0.022f; for (float t = 0; t <= 1.001f; t += 0.05f) foreach (var v in Lid(t)) Assert.IsFalse(v.x > a.x + D && v.x < b.x - D && v.y > a.y + D && v.y < b.y - D && v.z > a.z + D && v.z < b.z - D, t.ToString("0.00") + " " + v);
        }
        [Test] public void あききると_ふたは_二人の向かい側に_立っている()
        {
            var l = Lid(1); Assert.Less(l.Average(v => v.z), body.Min(v => v.z), "向こう側"); Assert.Greater(l.Max(v => v.y), body.Max(v => v.y) + 0.28f, "立っている"); Palace.LidAt(1, out _, out var q); Assert.That(Vector3.Angle(q * Vector3.up, Vector3.up), Is.InRange(95f, 120f));
        }
    }
}
