using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>二人のうごきの受けわたし：泳いでいるときと、会話や見せ場のあいだ</summary>
    public sealed class DuoTests
    {
        Hero[] h;
        static Hero Make(string who)
        {
            var g = new GameObject(who + " (test)") { hideFlags = HideFlags.HideAndDontSave }; g.SetActive(false); var o = g.AddComponent<Hero>(); o.data = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/" + who + ".bytes"); o.shader = Shader.Find("Ryugu/Hero"); o.floating = true; g.SetActive(true); return o;
        }
        [OneTimeSetUp] public void Up() { h = new[] { Make("kurenai"), Make("aoi") }; }
        [OneTimeTearDown] public void Down() { foreach (var o in h) Object.DestroyImmediate(o.gameObject); }

        // 灯や幻の場面のとちゅうで題の画面へもどると、つぎに遊ぶとき、首を曲げたまま泳いでいた
        [Test] public void A_new_start_does_not_keep_the_glance_of_a_stopped_scene()
        {
            h[0].look = new Vector2(0.5f, 0.1f); h[1].look = new Vector2(-0.5f, -0.3f); h[1].gone = 0.4f; new Duo(h[0], h[1], null); var a = h[0].look; var b = h[1].look; float c = h[1].gone; h[0].look = h[1].look = Vector2.zero; h[1].gone = 0; Assert.AreEqual(Vector2.zero, a); Assert.AreEqual(Vector2.zero, b); Assert.AreEqual(0, c);
        }
        // 芯へ突っこんだまま見せ場に入ると、会話のあいだ、だれもいない所から泡が出つづけていた
        [Test] public void A_dash_is_over_when_a_cut_begins()
        {
            var d = new Duo(h[0], h[1], null); d.Put(Vector3.zero, Vector3.forward); Assert.IsTrue(d.Dash(Vector3.forward)); Assert.Greater(d.Dashing, 0); d.held = true; Assert.AreEqual(0, d.Dashing);
        }
    }
}
