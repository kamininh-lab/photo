using UnityEngine;

namespace Ryugu
{
    /// <summary>
    /// カメラの置き場所。ふだんは、ねらった所（まうしろの少し上）。そこまでの間に岩があって、人に近づきすぎるときだけ、
    /// まわりのあいた所（来た道の上・左右・真上のほう）へ回りこむ。岩の中へは入れず、人とのあいだに岩をはさまない
    /// </summary>
    public sealed class Berth
    {
        const float SKIN = 0.30f, EDGE = 0.17f, ENOUGH = 1.35f, CAP = 1.9f, LOW = 3, SIDE = 100;
        /// <summary>ねらった所から、左右と上へ、何度ずらすか（上が −1 = 水平まで下げる）</summary>
        static readonly Vector2[] AROUND = { new Vector2(0, 30), new Vector2(0, 58), new Vector2(0, -1), new Vector2(30, 0), new Vector2(-30, 0), new Vector2(30, 30), new Vector2(-30, 30), new Vector2(30, -1), new Vector2(-30, -1), new Vector2(58, 0), new Vector2(-58, 0), new Vector2(58, 30), new Vector2(-58, 30), new Vector2(58, -1), new Vector2(-58, -1), new Vector2(88, 0), new Vector2(-88, 0), new Vector2(88, 35), new Vector2(-88, 35), new Vector2(88, -1), new Vector2(-88, -1) };
        Vector2 off; float near = -1; int held;
        public void Clear() { near = -1; off = Vector2.zero; held = 0; }

        /// <param name="o">人のまん中</param><param name="want">ねらった所</param><param name="back">泳いできた道の上の所</param>
        public Vector3 Find(World w, Vector3 o, Vector3 want, Vector3 back, Vector3 head, Vector3 foot, float dt)
        {
            var v = want - o; float far = v.magnitude; if (w == null || far < 0.5f) return want; float yaw = Mathf.Atan2(v.x, v.z) * Mathf.Rad2Deg, el = Mathf.Asin(Mathf.Clamp(v.y / far, -1, 1)) * Mathf.Rad2Deg, skin = Mathf.Clamp(w.Dist(o) - 0.04f, 0.08f, SKIN);
            Vector3 Way(Vector2 a) { float y = (yaw + a.x) * Mathf.Deg2Rad, e = Mathf.Clamp(el + a.y, LOW, 84) * Mathf.Deg2Rad; return new Vector3(Mathf.Sin(y) * Mathf.Cos(e), Mathf.Sin(e), Mathf.Cos(y) * Mathf.Cos(e)); }
            float Reach(Vector2 a, float l) { return w.Sweep(o, o + Way(a) * l, skin) * l; }
            // まうしろで足りるなら、そこ。足りないときだけ、まわりをさがす（いま居る所は、少しひいきする = ふらつかない）
            float room = Gap(o + Way(Vector2.zero) * Reach(Vector2.zero, far), head, foot); int pick = 0; var to = Vector2.zero; if (room < ENOUGH + (held != 0 ? 0.3f : 0))
            {
                float top = Mathf.Min(room, CAP) + (held == 0 ? 0.15f : 0), l = Mathf.Min(far, 3); void Try(int i, Vector2 a, float len, float cost) { float s = Mathf.Min(Gap(o + Way(a) * Reach(a, len), head, foot), CAP) - cost + (held == i ? 0.2f : 0); if (s > top) { top = s; pick = i; to = a; } }
                for (int i = 0; i < AROUND.Length; i++) { var a = AROUND[i]; if (a.y < 0) a.y = LOW - el; Try(i + 1, a, l, 0.55f * Mathf.Abs(a.x) / 90 + (a.y > 0 ? 0.30f * a.y / 60 : 0.10f)); }
                var b = back - o; float bl = b.magnitude, by = bl < 1.2f ? 999 : Mathf.DeltaAngle(yaw, Mathf.Atan2(b.x, b.z) * Mathf.Rad2Deg); if (Mathf.Abs(by) < SIDE) Try(99, new Vector2(by, Mathf.Asin(Mathf.Clamp(b.y / bl, -1, 1)) * Mathf.Rad2Deg - el), Mathf.Min(far, bl), 0.25f * Mathf.Abs(by) / 90);
            }
            held = pick; bool first = near < 0; float calm = first ? 1 : Mathf.Clamp01(near * far / 1.6f); off = first ? to : Mathx.Damp(off, to, Mathf.Lerp(0.04f, 0.10f, calm), dt);      // くっついているあいだは、急いで離れる
            float len0 = Mathf.Lerp(far, Mathf.Min(far, 3), Mathf.Clamp01(off.magnitude / 20)), open = Reach(off, len0) / far; near = first ? open : Mathx.Damp(near, open, open < near ? 0.03f : Mathf.Lerp(0.08f, 0.35f, calm), dt);
            var p = o + Way(off) * (near * far); float k = w.Sweep(o, p, EDGE); if (k < 1) { near *= k; p = o + (p - o) * k; } return p;
        }
        /// <summary>点 e から、体（a〜b の長い棒）までの近さ</summary>
        static float Gap(Vector3 e, Vector3 a, Vector3 b) { var v = b - a; float l = v.sqrMagnitude, u = l < 1e-6f ? 0 : Mathf.Clamp01(Vector3.Dot(e - a, v) / l); return (a + v * u - e).magnitude; }
    }
}
