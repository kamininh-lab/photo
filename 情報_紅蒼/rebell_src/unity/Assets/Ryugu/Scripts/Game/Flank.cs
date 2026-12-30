using UnityEngine;

namespace Ryugu
{
    /// <summary>となりを泳ぐ人の、いる側と、体の間</summary>
    public static class Flank
    {
        const float NARROW = 1.2f, WIDER = 0.9f, TURNED = 0.35f;
        /// <summary>どちらの側（+1 か -1）を泳ぐか。岩が近ければ広いほうへ。泳ぐ人がふり返ったときは、体をすりぬけずに、いまいるほうの側へ替える</summary>
        /// <param name="now">となりの人の、横へのずれ（m。+ の側が +）</param><param name="plus">+ の側の広さ</param><param name="minus">- の側の広さ</param>
        public static float Side(float side, float now, float plus, float minus)
        {
            float here = side > 0 ? plus : minus, there = side > 0 ? minus : plus; if (here < NARROW && there > here + WIDER) return -side; if (now * side < -TURNED && there >= NARROW) return -side; return side;
        }
        /// <summary>泳ぐ人との間を、min（m）より近くしない。ぴったり重なっていたら、横へ出す</summary>
        public static Vector3 Apart(Vector3 lead, Vector3 buddy, Vector3 sideways, float min)
        {
            var d = buddy - lead; float l = d.magnitude; if (l >= min) return buddy; return lead + (l > 0.02f ? d / l : sideways.normalized) * min;
        }
    }
}
