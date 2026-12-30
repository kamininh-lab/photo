using UnityEngine;

namespace Ryugu
{
    /// <summary>助けた生き物たちの、おたがいの間と、待つ所</summary>
    public static class Crowd
    {
        /// <summary>となりと min（m）より近いとき、はなれる向きに、足りない分だけ。遠ければ 0。ぴったり同じ所なら上へ</summary>
        public static Vector3 Push(Vector3 me, Vector3 other, float min) { var d = me - other; float l = d.magnitude; if (l >= min) return Vector3.zero; return (l > 0.02f ? d / l : Vector3.up) * (min - l); }
        /// <summary>せまい洞窟の部屋（まん中 c）で、小さく回る所</summary>
        public static Vector3 Den(Vector3 c, int id, float time) { float a = id * 2.399f + time * 0.75f; return c + new Vector3(Mathf.Cos(a) * 1.7f, 0.5f + 0.35f * Mathf.Sin(time * 1.1f + id), Mathf.Sin(a) * 1.7f); }
        /// <summary>c のまわりを、ゆっくり回って待つ所。1 匹ずつ、角度と高さをずらす</summary>
        public static Vector3 Nest(Vector3 c, float r, int id, float time) { float a = id * 2.399f + time * 0.22f; return c + new Vector3(Mathf.Cos(a) * r, 3.2f * (id % 3) + 0.45f * Mathf.Sin(time * 0.6f + id * 1.7f), Mathf.Sin(a) * r); }
    }
}
