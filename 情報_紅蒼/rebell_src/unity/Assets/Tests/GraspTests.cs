using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>手をとって引き起こす場面：どちらが助ける役でも、手と手がつながったまま、二人とも床に立つ</summary>
    public sealed class GraspTests
    {
        Hero[] h;
        static Hero Make(string who)
        {
            var g = new GameObject(who + " (test)") { hideFlags = HideFlags.HideAndDontSave }; g.SetActive(false); var o = g.AddComponent<Hero>(); o.data = AssetDatabase.LoadAssetAtPath<TextAsset>("Assets/Ryugu/Data/" + who + ".bytes"); o.shader = Shader.Find("Ryugu/Hero"); o.floating = true; g.SetActive(true); Assert.IsNotNull(o.Model, who + " のモデルが読めない"); return o;
        }
        [OneTimeSetUp] public void Up() { h = new[] { Make("kurenai"), Make("aoi") }; Grasp.Prepare(h[0], h[1]); }
        [OneTimeTearDown] public void Down() { foreach (var o in h) Object.DestroyImmediate(o.gameObject); }

        void Show(int helper, float t)
        {
            string m = Grasp.Motion(helper); var face = Vector3.forward; for (int i = 0; i < 2; i++) { h[i].Play(m, 0); h[i].transform.SetPositionAndRotation(Grasp.Place(Vector3.zero, face, i == helper) + Vector3.up * h[i].HipHeight(m), Quaternion.LookRotation(face)); h[i].Clock = t; h[i].Pose(); }
        }
        Vector3 Gap(int helper, float t) { Show(helper, t); return h[helper].Hand(false) - h[1 - helper].Hand(true); }
        float Hands(int helper, float t) { Show(helper, t); return (h[helper].Hand(false) - h[1 - helper].Hand(true)).magnitude; }

        [Test] public void Hands_are_apart_before_they_meet([Values(0, 1)] int helper) { Assert.Greater(Hands(helper, Grasp.START), 0.30f); }
        [Test] public void Hands_stay_joined_whoever_helps([Values(0, 1)] int helper, [Values(2.15f, 2.6f, 3.1f, 3.6f, 5f, 6.2f)] float t) { Assert.Less(Hands(helper, t), 0.21f); Assert.AreEqual(Hands(0, t), Hands(helper, t), 0.03f, "もとの組み合わせと、同じくらいの近さ"); }
        [Test] public void Hands_fit_as_closely_as_in_the_original([Values(2.15f, 2.6f, 3.1f, 3.6f, 5f, 6.2f)] float t) { Assert.Less((Gap(1, t) - Gap(0, t)).magnitude, 0.006f, "手と手の場所のずれ（m）"); }
        [Test] public void The_one_who_was_caught_is_low_at_first_and_stands_in_the_end([Values(0, 1)] int helper)
        {
            Show(helper, Grasp.START); Assert.Greater(h[helper].HeadPos.y - h[1 - helper].HeadPos.y, 0.35f); Show(helper, Grasp.REST); Assert.AreEqual(h[helper].HeadPos.y, h[1 - helper].HeadPos.y, 0.12f);
        }
        [Test] public void Both_stand_on_the_same_floor([Values(0, 1)] int helper)
        {
            Show(helper, Grasp.REST); for (int i = 0; i < 2; i++) { float low = Mathf.Min(h[i].Foot(true).y, h[i].Foot(false).y); Assert.That(low, Is.InRange(0.03f, 0.16f), "足首の高さ " + i); }
        }
        [Test] public void Borrowed_motion_keeps_her_own_hair_and_weapon()
        {
            for (int i = 0; i < 2; i++)
            {
                HeroFile a = h[i].Model.file, b = h[1 - i].Model.file; var names = new HashSet<string>(); foreach (var n in b.nodes) names.Add(n.name); var mine = a.motions["p_help"]; var got = a.motions["p_help2"]; var theirs = b.motions["p_help"]; int own = 0, body = 0;
                foreach (var c in got.ch) { var name = a.nodes[c.node].name; if (name == a.who) continue; /* 体ぜんたいの大きさ（背たけ）は、もう一人の物 */ if (!names.Contains(name)) { own++; Assert.IsTrue(System.Array.Exists(mine.ch, d => d.node == c.node && d.path == c.path && ReferenceEquals(d.val, c.val)), name); } else if (c.path != 2) { body++; Assert.IsTrue(System.Array.Exists(theirs.ch, d => b.nodes[d.node].name == name && d.path == c.path && ReferenceEquals(d.val, c.val)), name); } }
                Assert.Greater(own, 8); Assert.Greater(body, 40); Assert.AreEqual(theirs.dur, got.dur); Assert.IsTrue(got.Pair);
            }
        }
        [Test] public void Clock_runs_once_and_then_only_breathes()
        {
            Assert.AreEqual(Grasp.START, Grasp.Clock(0), 1e-4f); float was = Grasp.Clock(0), most = 0, least = 9; for (float t = 0; t < 40; t += 1 / 60f) { float c = Grasp.Clock(t); Assert.LessOrEqual(Mathf.Abs(c - was), 1.05f / 60f, "とばない"); was = c; if (t > Grasp.END) { most = Mathf.Max(most, c); least = Mathf.Min(least, c); } } Assert.LessOrEqual(most, Grasp.END); Assert.GreaterOrEqual(least, Grasp.REST - 1e-3f); Assert.Greater(most - least, 0.5f, "立っているあいだも、少し動く");
        }
    }
}
