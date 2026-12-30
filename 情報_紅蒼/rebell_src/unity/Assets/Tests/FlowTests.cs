using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>潮の流れ：管の中では流れ、外では止まっている。息をするように強弱のつく潮もある</summary>
    public sealed class FlowTests
    {
        static Flow Straight(float period = 0, float open = 1) { var f = new Flow(); f.Add(new[] { new Vector3(0, 0, 0), new Vector3(0, 0, 10), new Vector3(0, 0, 20) }, 3, 4, period, open); return f; }
        [Test] public void Middle_of_the_tube_carries_you_along_at_full_speed() { var v = Straight().At(new Vector3(0, 0, 10), 0); Assert.AreEqual(4, v.z, 0.05f); Assert.AreEqual(0, v.x, 0.01f); }
        [Test] public void Water_outside_the_tube_is_still() { Assert.AreEqual(0, Straight().At(new Vector3(5, 0, 10), 0).magnitude, 1e-4f); Assert.AreEqual(0, Straight().At(new Vector3(0, 0, 40), 0).magnitude, 1e-4f); }
        [Test] public void It_weakens_toward_the_wall() { var f = Straight(); float mid = f.At(new Vector3(1.0f, 0, 10), 0).z, edge = f.At(new Vector3(2.6f, 0, 10), 0).z; Assert.Greater(mid, edge); Assert.Greater(edge, 0); }
        [Test] public void A_bent_tube_turns_the_water() { var f = new Flow(); f.Add(new[] { new Vector3(0, 0, 0), new Vector3(0, 0, 10), new Vector3(10, 0, 10) }, 3, 4); var v = f.At(new Vector3(7, 0, 10), 0); Assert.Greater(v.x, 3.5f); Assert.AreEqual(0, v.z, 0.3f); }
        [Test] public void A_breathing_tide_stops_and_starts_again() { var f = Straight(6, 0.5f); float strong = f.At(new Vector3(0, 0, 10), 1.5f).z, calm = f.At(new Vector3(0, 0, 10), 4.5f).z, again = f.At(new Vector3(0, 0, 10), 7.5f).z; Assert.Greater(strong, 3.5f); Assert.Less(calm, 0.2f); Assert.AreEqual(strong, again, 0.01f); }
        [Test] public void Where_two_tides_meet_the_stronger_one_wins() { var f = Straight(); f.Add(new[] { new Vector3(0, 0, 20), new Vector3(0, 0, 0) }, 3, 9); Assert.Less(f.At(new Vector3(0, 0, 10), 0).z, -6); }
        [Test] public void A_tide_can_be_shut_and_opened() { var f = Straight(); f.Strength(0, 0); Assert.AreEqual(0, f.At(new Vector3(0, 0, 10), 0).magnitude, 1e-4f); f.Strength(0, 1); Assert.Greater(f.At(new Vector3(0, 0, 10), 0).z, 3.5f); }
    }
}
