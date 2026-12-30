using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>くだいた岩のかけら。飛びちっても、泳いでいる人とカメラのあいだには来ない（人が見えなくならない）</summary>
    public sealed class SmashTests
    {
        static Level level; static Level L { get { return level ?? (level = new Level()); } }
        [Test] public void かけらは_泳ぐ人をかくさない([Values(0, 1, 2, 3, 4, 5)] int k)
        {
            Prop.toon = Shader.Find("Ryugu/Toon"); var go = new GameObject("smash"); try
            {
                var s = new Stage(L, go.transform) { see = true }; var c = L.route.At(40) + Vector3.up * 2; var d = Quaternion.Euler(k % 3 * 25 - 25, k * 60, 0) * Vector3.forward; var o = s.Pile(c, 1.75f, null, 101); int before = go.GetComponentsInChildren<MeshRenderer>().Length; Assert.AreEqual(5, before);
                Vector3 p = c - d * 2.4f, v = d * 9; int frames = 0, hidden = 0; float DT = 1f / 30, near = 9; for (int i = 0; i < 66; i++)
                {
                    v *= Mathf.Exp(-1.3f * DT); p += v * DT; s.eye = p - d * 2.64f + Vector3.up * 1.08f; s.Tick(DT, p, v, 0, true, true, out _, out _); if (!o.broken) continue; frames++; bool hit = false;
                    foreach (var r in go.GetComponentsInChildren<MeshRenderer>().Where(q => q.name.StartsWith("Rock"))) { var q = r.transform.position; float size = r.transform.lossyScale.x * 0.95f; var line = p - s.eye; float u = Mathf.Clamp01(Vector3.Dot(q - s.eye, line) / line.sqrMagnitude), m = (q - s.eye - line * u).magnitude - size; near = Mathf.Min(near, m); if (m < 0.05f && u < 0.97f) hit = true; } if (hit) hidden++;
                }
                Assert.IsTrue(o.broken, "くだけていない"); Assert.Greater(frames, 40); string t = "かくれた " + hidden + " / " + frames + " コマ　いちばん近い " + near.ToString("F2") + " m"; TestContext.WriteLine(t); Assert.LessOrEqual(hidden, 4, t);
            }
            finally { Object.DestroyImmediate(go); }
        }
    }
}
