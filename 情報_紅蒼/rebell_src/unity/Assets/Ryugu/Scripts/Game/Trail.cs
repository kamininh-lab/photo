using UnityEngine;

namespace Ryugu
{
    /// <summary>通ってきた道すじ（新しい順に、約 10 m ぶん）。せまい所では、カメラがこの上をついて行く</summary>
    public sealed class Trail
    {
        const int MAX = 48; const float STEP = 0.2f, JUMP = 3; readonly Vector3[] p = new Vector3[MAX]; int head = -1, count; Vector3 now;
        public void Clear() { count = 0; head = -1; }
        /// <summary>いまの場所を、毎コマ入れる。0.2 m 動くごとに 1 点ずつ残す。遠くへとんだら、始めなおす</summary>
        public void Add(Vector3 q)
        {
            if (count > 0 && (q - now).sqrMagnitude > JUMP * JUMP) Clear(); now = q; if (count > 0 && (q - p[head]).sqrMagnitude < STEP * STEP) return; head = (head + 1) % MAX; p[head] = q; count = Mathf.Min(count + 1, MAX);
        }
        /// <summary>道すじにそって、d（m）だけもどった所。そこまで泳いでいなければ、いちばん古い所</summary>
        public Vector3 Back(float d)
        {
            var a = now; for (int i = 0; i < count; i++) { var b = p[(head - i + MAX) % MAX]; float l = (b - a).magnitude; if (l >= d) return a + (b - a) * (d / Mathf.Max(l, 1e-5f)); d -= l; a = b; } return a;
        }
    }
}
