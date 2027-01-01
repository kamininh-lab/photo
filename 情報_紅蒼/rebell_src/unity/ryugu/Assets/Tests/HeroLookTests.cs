using System.Linq;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>紅と蒼の見た目：もとの 3D ステージで見えている物が、Unity へ移すときに落ちていないか</summary>
    public sealed class HeroLookTests
    {
        Hero kurenai, aoi;
        static Hero Make(string who)
        {
            var g = new GameObject(who + " (test)") { hideFlags = HideFlags.HideAndDontSave }; g.SetActive(false); var o = g.AddComponent<Hero>(); o.data = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/" + who + ".bytes"); o.shader = Shader.Find("Ryugu/Hero"); o.floating = true; g.SetActive(true); Assert.IsNotNull(o.Model, who + " のモデルが読めない"); return o;
        }
        [OneTimeSetUp] public void Up() { kurenai = Make("kurenai"); aoi = Make("aoi"); }
        [OneTimeTearDown] public void Down() { Object.DestroyImmediate(kurenai.gameObject); Object.DestroyImmediate(aoi.gameObject); }

        static void Show(Hero h, string motion) { h.Play(motion, 0); h.Clock = 0.5f; h.Pose(); }
        static bool Seen(Hero h, string part) { var p = h.Model.parts.FirstOrDefault(q => q.name == part); Assert.IsNotNull(p, part + " という部品がない"); return h.Visible(p); }

        // 腰の刀が、鞘だけになっていた。鞘におさまった刀（katanaS）は、手ににぎる刀（katana）とは別の部品
        [Test] public void Aoi_carries_her_sword_in_the_scabbard([Values("idle", "swim", "float", "hang")] string motion) { Show(aoi, motion); Assert.IsTrue(Seen(aoi, "katanaS")); Assert.IsFalse(Seen(aoi, "katana")); }
        [Test] public void A_drawn_sword_is_not_in_the_scabbard_as_well() { Show(aoi, "tech1"); Assert.IsTrue(Seen(aoi, "katana")); Assert.IsFalse(Seen(aoi, "katanaS")); }

        // 蒼のくつしたのひし形が、片方の足だけ消えていた。模様の絵を、横に 2 回くり返して使っている
        [Test] public void Patterns_that_go_round_twice_are_repeated()
        {
            var m = aoi.Model; int n = 0;
            for (int i = 0; i < m.parts.Length; i++) for (int k = 0; k < m.parts[i].draws.Length; k++)
            {
                var f = m.file.parts[i]; var g = f.groups[k]; if (g.tex < 0 || g.line || g.all.Max(q => Mathf.Max(f.uv[q].x, f.uv[q].y)) < 1.01f) continue;
                n++; Assert.AreEqual(TextureWrapMode.Repeat, m.parts[i].draws[k].mat.GetTexture("_Tex").wrapMode, f.name + " の模様");
            }
            Assert.Greater(n, 0, "くり返す模様が、ひとつも見つからない");
        }
    }
}
