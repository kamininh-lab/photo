using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>自動の泳ぎ手の、まわり道。岩のすぐきわではなく、あいた所のまん中を通るか（きわを通ると、体が岩にこすれて、もたつく）</summary>
    public sealed class DetourTests
    {
        static Level level; static Level L { get { return level ?? (level = new Level()); } }
        static float Length(List<Vector3> w, Vector3 a) { float l = 0; foreach (var p in w) { l += (p - a).magnitude; a = p; } return l; }

        [Test] public void 広い所では_遠まわりしない() { var sea = new World { ground = (x, z) => -90, rough = 0 }; var a = new Vector3(0, -30, 0); var b = new Vector3(9, -26, 14); var w = Detour.Find(sea, a, b); Assert.IsNotNull(w); Assert.Less(Length(w, a), (b - a).magnitude * 1.25f); }
        [Test] public void わきの洞窟へは_口のまん中を通って入る()
        {
            var l = L; var d = l.route.Dir(l.caveAt); var r = Vector3.Cross(Vector3.up, d).normalized; var up = Vector3.up; var room = l.caveRoom; float tight = 9, sum = 0; int n = 0, rub = 0; string s = "";
            foreach (var q in new[] { l.route.At(l.caveAt - 9), l.route.At(l.caveAt - 4), l.route.At(l.caveAt + 3), l.caveMouth - r * 1.6f + up * 1.7f - d * 2.2f })
            {
                var a = q; var z = Vector3.zero; l.world.Push(ref a, 0.8f, ref z); var w = Detour.Find(l.world, a, room); Assert.IsNotNull(w, "道がない"); s += "\n長さ " + Length(w, a).ToString("F1") + "（まっすぐ " + (room - a).magnitude.ToString("F1") + "）: ";
                foreach (var p in w.Take(w.Count - 1)) { float c = l.world.Dist(p); s += c.ToString("F1") + " "; tight = Mathf.Min(tight, c); sum += Mathf.Min(c, 2); n++; if (c < 0.85f) rub++; } Assert.Less(Length(w, a), (room - a).magnitude * 1.8f, "遠まわりしすぎ" + s);
            }
            s = "いちばんせまい " + tight.ToString("F2") + "　平均 " + (sum / n).ToString("F2") + "　きわ（0.85 m より近い）" + rub + " / " + n + s; TestContext.WriteLine(s); Assert.LessOrEqual(rub, n * 0.05f, s);
        }
    }
}
