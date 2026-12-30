using NUnit.Framework;
using UnityEngine;

namespace Ryugu.Tests
{
    /// <summary>カメラのすぐ前に来た物を、すかして消す決まり</summary>
    public sealed class VeilTests
    {
        static readonly Vector3 A = new Vector3(0, 0, 4), B = new Vector3(0, 0, 6);
        [Test] public void Far_things_stay_solid() { Assert.AreEqual(0, Veil.Of(Vector3.zero, A, B, 1.5f, 2.4f)); }
        [Test] public void Things_right_before_the_eye_are_gone() { Assert.AreEqual(1, Veil.Of(new Vector3(0, 0, 3), A, B, 1.5f, 2.4f)); }
        [Test] public void Between_the_two_it_changes_smoothly() { float a = Veil.Of(new Vector3(0, 0, 1.8f), A, B, 1.5f, 2.4f), b = Veil.Of(new Vector3(0, 0, 2.2f), A, B, 1.5f, 2.4f); Assert.That(a, Is.InRange(0.01f, 0.6f)); Assert.That(b, Is.InRange(0.5f, 0.99f)); Assert.Greater(b, a); }
        [Test] public void The_middle_of_a_long_body_counts_too() { Assert.AreEqual(1, Veil.Of(new Vector3(0.5f, 0, 5), A, B, 1.5f, 2.4f)); }
        [Test] public void Behind_the_far_end_is_measured_from_the_end() { Assert.AreEqual(0, Veil.Of(new Vector3(0, 0, 9), A, B, 1.5f, 2.4f)); }
        [Test] public void A_body_without_length_is_a_point() { Assert.AreEqual(1, Veil.Of(new Vector3(0, 1, 4), A, A, 1.5f, 2.4f)); }
    }
}
