using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>プログラムで作る形の検査。点の場所が「数でない値」になると、その三角形がぬけて、穴があく。Unity の中でだけ動く（Mesh を作るため）</summary>
    public class ShapeTests
    {
        static void Whole(Mesh m)
        {
            var v = m.vertices; var t = m.triangles; int bad = 0; foreach (var p in v) if (!(p.sqrMagnitude < 1e8f)) bad++; Assert.AreEqual(0, bad, m.name + " の点 " + v.Length + " 個のうち、場所の決まらない点");
            int far = 0; foreach (var i in t) if (i < 0 || i >= v.Length) far++; Assert.AreEqual(0, far, m.name + " の三角形"); Assert.Greater(t.Length, 0);
        }
        [Test] public void ウミガメの甲羅に_穴があかない() { Whole(TurtleShape.Mesh); }
        [Test] public void ウミガメの甲羅は_てっぺんがいちばん高い() { float top = 0; foreach (var p in TurtleShape.Mesh.vertices) top = Mathf.Max(top, p.y); Assert.That(top, Is.InRange(0.41f, 0.46f)); }
        // 管が真下へ曲がる所で、輪が半回転ねじれて、そこだけ糸のように細くなっていた（機亀の中の管）
        [Test] public void 管は_急に曲がっても_細くならない([Values(0, 1, 2, 3, 4, 5)] int i)
        {
            float a = i * 1.05f + 0.4f; var k = new MeshKit { color = Color.white }; k.Tube(new[] { new Vector3(1.0f + Mathf.Cos(a) * 1.2f, 2.7f + Mathf.Sin(a) * 1.2f, 5.9f), new Vector3(1.0f + Mathf.Cos(a) * 3.2f, 2.9f + Mathf.Sin(a) * 1.9f, 6.9f), new Vector3(Mathf.Cos(a) * 6.4f, Mathf.Max(0.2f, 2.0f + Mathf.Sin(a) * 2.4f), 5.0f - 2 * Mathx.Hash(i, 3, 4)), new Vector3(Mathf.Cos(a) * 9.0f, 0.1f, 2.0f - 4 * Mathx.Hash(i, 4, 4)) }, v => 0.2f, 9);
            var q = k.Build("tube").vertices; int R = 10, rings = q.Length / R; float thin = 1; Vector3 Mid(int r) { var m = Vector3.zero; for (int j = 0; j < 9; j++) m += q[r * R + j]; return m / 9; }
            for (int r = 0; r + 1 < rings; r++) for (int j = 0; j < 9; j++) thin = Mathf.Min(thin, ((q[r * R + j] + q[(r + 1) * R + j]) / 2 - (Mid(r) + Mid(r + 1)) / 2).magnitude / 0.2f); Assert.Greater(thin, 0.8f, "となりの輪とのあいだの太さ（もとの太さ = 1）");
        }
        [Test] public void 貝に_穴があかない() { Whole(Shapes.Shell(0)); Whole(Shapes.Shell(23)); Whole(Shapes.Blank); }
    }
}
