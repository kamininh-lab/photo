using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>灯のにじみは、真下の砂の高さを知っている（砂の面へ近づくほど うすくして、砂に切られた横の線を見せないため）</summary>
    public sealed class GlowTests
    {
        [Test] public void にじみは_動いた先の_砂の高さを_おぼえなおす()
        {
            var o = new GameObject("Fx test"); o.SetActive(false); var was = Fx.I; var fx = o.AddComponent<Fx>(); fx.shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Ryugu/Shaders/Fx.shader"); o.SetActive(true);
            try { fx.ground = (x, z) => -20 + x * 0.5f + z; var l = fx.Lamp(new Vector3(4, -10, 2), 1, Color.white); fx.Tick(0.02f); Assert.AreEqual(-16, l.floor, 1e-3f); l.p = new Vector3(10, -10, 3); fx.Tick(0.02f); Assert.AreEqual(-12, l.floor, 1e-3f); }
            finally { Object.DestroyImmediate(o); if (was != null) { was.enabled = false; was.enabled = true; } }
        }
        [Test] public void 砂の高さを知らない所では_うすくしない()
        {
            var o = new GameObject("Fx test"); o.SetActive(false); var was = Fx.I; var fx = o.AddComponent<Fx>(); fx.shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Ryugu/Shaders/Fx.shader"); o.SetActive(true);
            try { var l = fx.Lamp(new Vector3(4, -10, 2), 1, Color.white); fx.Tick(0.02f); Assert.Less(l.floor, -1e5f); }
            finally { Object.DestroyImmediate(o); if (was != null) { was.enabled = false; was.enabled = true; } }
        }
    }
}
