using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>海の上の場面（はじまり・おわり）</summary>
    public sealed class ShoreTests
    {
        static Shore Make(out GameObject home) { Prop.toon = Shader.Find("Ryugu/Toon"); home = new GameObject("home"); return new Shore(home.transform, Shader.Find("Ryugu/Sky"), Shader.Find("Ryugu/Wave")); }

        [Test] public void 海面にうかべた貝は_とちゅうで題の画面にもどっても_のこらない()
        {
            var s = Make(out var home); var t = s.Put("shell", Shapes.Blank, null, 0.44f); Assert.IsTrue(t != null); Assert.AreEqual(0.44f, t.localScale.x, 1e-4f); s.Kill(); bool left = t != null; if (left) Object.DestroyImmediate(t.gameObject); Object.DestroyImmediate(home); Assert.IsFalse(left, "海の上の場面を片づけたのに、貝がのこっている");
        }
        [Test] public void うかべた貝は_出すと決めるまで_見えない()
        {
            var s = Make(out var home); var t = s.Put("shell", Shapes.Blank, null, 0.44f); bool a = t.gameObject.activeSelf; if (t != null) Object.DestroyImmediate(t.gameObject); s.Kill(); Object.DestroyImmediate(home); Assert.IsFalse(a);
        }
    }
}
