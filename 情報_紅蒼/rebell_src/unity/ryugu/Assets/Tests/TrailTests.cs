using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>通ってきた道すじ。せまい所で、カメラが、泳いできた所をたどってついて行くために使う</summary>
    public class TrailTests
    {
        static Trail Swim(params Vector3[] corners) { var t = new Trail(); for (int i = 0; i + 1 < corners.Length; i++) { int n = Mathf.CeilToInt((corners[i + 1] - corners[i]).magnitude / 0.05f); for (int k = i == 0 ? 0 : 1; k <= n; k++) t.Add(corners[i] + (corners[i + 1] - corners[i]) * ((float)k / n)); } return t; }
        static void Near(Vector3 want, Vector3 got, float e = 0.03f) { Assert.That((want - got).magnitude, Is.LessThan(e), "want " + want.x + "," + want.y + "," + want.z + " got " + got.x + "," + got.y + "," + got.z); }

        [Test] public void まっすぐ来たら_まっすぐうしろ() { Near(new Vector3(0, 0, 2.5f), Swim(Vector3.zero, new Vector3(0, 0, 5)).Back(2.5f)); }
        [Test] public void かどを曲がっても_来た道の上() { Near(new Vector3(0, 0, 3.5f), Swim(Vector3.zero, new Vector3(0, 0, 5), new Vector3(1, 0, 5)).Back(2.5f), 0.12f); }
        [Test] public void まだ少ししか泳いでいなければ_はじめの所() { Near(Vector3.zero, Swim(Vector3.zero, new Vector3(0, 0, 1)).Back(2.5f), 0.21f); }
        [Test] public void とんだら_道すじを始めなおす() { var t = Swim(Vector3.zero, new Vector3(0, 0, 5)); t.Add(new Vector3(40, 0, 0)); Near(new Vector3(40, 0, 0), t.Back(2.5f)); }
        [Test] public void 止まっていても_道すじは消えない() { var t = Swim(Vector3.zero, new Vector3(0, 0, 5)); for (int i = 0; i < 500; i++) t.Add(new Vector3(0, 0, 5)); Near(new Vector3(0, 0, 2.5f), t.Back(2.5f)); }
        [Test] public void なめらかに動く() { var t = new Trail(); Vector3 was = Vector3.zero; for (int i = 0; i < 300; i++) { t.Add(new Vector3(0, 0, i * 0.04f)); var b = t.Back(2.5f); if (i > 90) Assert.AreEqual(0.04f, (b - was).magnitude, 0.01f, "frame " + i); was = b; } }
    }
}
