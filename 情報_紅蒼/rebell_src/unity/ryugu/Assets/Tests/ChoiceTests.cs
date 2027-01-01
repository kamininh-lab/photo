using NUnit.Framework;
using Ryugu;
using UnityEngine;

namespace Ryugu.Tests
{
    public class ChoiceTests
    {
        // 「あける」「そのまま、おいていく」の札は、画面の左右に同じだけはなして置く。箱がずれると、片方の札にふれる
        [Test]
        public void The_box_stays_in_the_middle_of_the_picture_while_choosing()
        {
            var box = new Vector3(3, -70, 1130);
            for (float t = 0; t < 12; t += 0.5f)
            {
                var v = Director.Choice(box, t); var q = Quaternion.LookRotation(v.at - v.eye); var p = Quaternion.Inverse(q) * (box - v.eye);
                float x = p.x / (p.z * Mathf.Tan(v.fov * 0.5f * Mathf.Deg2Rad)) * 360;    // 高さ 720 の画面での、まん中からのずれ
                Assert.Less(Mathf.Abs(x), 4, "at " + t + " s");
            }
        }
    }
}
