using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>大潮の、紅と蒼の泡の輪：その色の人でくぐると、つながっていく</summary>
    public sealed class RingsTests
    {
        static Rings Two() { return new Rings(new Ring(new Vector3(0, 0, 10), Vector3.forward, false), new Ring(new Vector3(0, 0, 20), Vector3.forward, true)); }
        static Pass Go(Rings r, float x, float z0, float z1, int lead) { return r.Move(new Vector3(x, 0, z0), new Vector3(x, 0, z1), lead); }
        [Test] public void Nothing_happens_between_rings() { Assert.AreEqual(Pass.None, Go(Two(), 0, 2, 4, 0)); }
        [Test] public void The_right_colour_through_the_middle_counts() { var r = Two(); Assert.AreEqual(Pass.Good, Go(r, 0.5f, 9, 11, 0)); Assert.AreEqual(1, r.Good); Assert.AreEqual(1, r.Chain); }
        [Test] public void The_other_colour_does_not_count_and_ends_the_chain() { var r = Two(); Go(r, 0, 9, 11, 0); Assert.AreEqual(Pass.Wrong, Go(r, 0, 19, 21, 0)); Assert.AreEqual(1, r.Good); Assert.AreEqual(0, r.Chain); }
        [Test] public void Swimming_outside_the_ring_is_a_miss() { var r = Two(); Assert.AreEqual(Pass.Miss, Go(r, 6, 9, 11, 0)); Assert.AreEqual(0, r.Good); }
        [Test] public void One_ring_counts_only_once() { var r = Two(); Go(r, 0, 9, 11, 0); Assert.AreEqual(Pass.None, Go(r, 0, 9, 11, 0)); Assert.AreEqual(1, r.Good); }
        [Test] public void Swapping_in_time_makes_a_longer_chain() { var r = Two(); Go(r, 0, 9, 11, 0); Go(r, 0, 19, 21, 1); Assert.AreEqual(2, r.Chain); Assert.AreEqual(2, r.Best); }
        [Test] public void The_best_chain_is_remembered_after_a_miss() { var r = Two(); Go(r, 0, 9, 11, 0); Go(r, 9, 19, 21, 1); Assert.AreEqual(0, r.Chain); Assert.AreEqual(1, r.Best); }
        [Test] public void It_tells_which_ring_comes_next() { var r = Two(); Assert.AreEqual(0, r.Next); Go(r, 0, 9, 11, 0); Assert.AreEqual(1, r.Next); }
        [Test] public void Going_back_for_another_try_starts_the_rings_over_from_there() { var r = Two(); Go(r, 0, 9, 11, 0); Go(r, 0, 19, 21, 1); r.Rewind(1); Assert.AreEqual(1, r.Next); Assert.AreEqual(1, r.Good); }
    }
}
